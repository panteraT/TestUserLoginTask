const { validateIdentifier } = require('../utils/validateIdentifier');
const { resolveDeviceId } = require('../utils/deviceId');
const userService = require('../services/userService');
const tokenService = require('../services/tokenService');

const signup = async (req, res, next) => {
    try {
        const { id, password } = req.body;

        if (!password || typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({
                error: 'Password is required and must be at least 6 characters'
            });
        }

        const validation = validateIdentifier(id);
        if (!validation.valid) {
            return res.status(400).json({ error: validation.message });
        }

        const existing = await userService.findByIdentifier(validation.normalized);
        if (existing) {
            return res.status(409).json({ error: 'User with this id is already registered' });
        }

        const user = await userService.createUser(validation.normalized, password);
        const deviceId = resolveDeviceId(req);
        const tokens = await tokenService.createTokenPair(user.id, deviceId);

        res.status(201).json({
            id: user.identifier,
            deviceId: tokens.deviceId,
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken
        });
    } catch (err) {
        next(err);
    }
};

const signin = async (req, res, next) => {
    try {
        const { id, password } = req.body;

        if (!id || !password) {
            return res.status(400).json({ error: 'id and password are required' });
        }

        const validation = validateIdentifier(id);
        if (!validation.valid) {
            return res.status(400).json({ error: validation.message });
        }

        const user = await userService.findByIdentifier(validation.normalized);
        if (!user) {
            return res.status(401).json({ error: 'Invalid id or password' });
        }

        const validPassword = await userService.verifyPassword(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid id or password' });
        }

        const deviceId = resolveDeviceId(req);
        const tokens = await tokenService.createTokenPair(user.id, deviceId);

        res.json({
            id: user.identifier,
            deviceId: tokens.deviceId,
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken
        });
    } catch (err) {
        next(err);
    }
};

const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken: refreshTokenValue } = req.body;
        const deviceId = (req.headers['x-device-id'] || req.body?.deviceId || '').toString().trim();

        if (!refreshTokenValue || !deviceId) {
            return res.status(400).json({
                error: 'refreshToken in body and deviceId (or X-Device-Id header) are required'
            });
        }

        const tokens = await tokenService.refreshTokenPair(refreshTokenValue, deviceId);

        res.json({
            deviceId: tokens.deviceId,
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken
        });
    } catch (err) {
        if (!err.status) {
            err.status = 401;
        }
        next(err);
    }
};

const info = async (req, res, next) => {
    try {
        const identifier = await userService.getUserIdentifier(req.user.id);

        if (!identifier) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ id: identifier });
    } catch (err) {
        next(err);
    }
};

const logout = async (req, res, next) => {
    try {
        await tokenService.logoutDevice(req.user.id, req.user.deviceId);
        res.json({ message: 'Logged out; tokens for this device have been revoked' });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    signup,
    signin,
    refreshToken,
    info,
    logout
};
