const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/jwt');
const { isSessionActive } = require('../services/tokenService');

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'JWT token required in Authorization header' });
    }

    const token = authHeader.slice(7);

    try {
        const decoded = jwt.verify(token, jwtSecret);

        if (!decoded.userId || !decoded.deviceId) {
            return res.status(401).json({ error: 'Invalid token' });
        }

        // JWT may still verify after logout; enforce server-side session state.
        const active = await isSessionActive(decoded.userId, decoded.deviceId);
        if (!active) {
            return res.status(401).json({ error: 'Session ended or token revoked' });
        }

        req.user = {
            id: decoded.userId,
            deviceId: decoded.deviceId
        };

        next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

module.exports = authMiddleware;
