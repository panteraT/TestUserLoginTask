/**
 * Token/session lifecycle.
 *
 * - Access JWT: short-lived (JWT_EXPIRES_IN, e.g. 10m), not stored in DB.
 * - Refresh token: stored as hash in `tokens`; `expires_at` is refresh lifetime (e.g. 7d).
 * - One active session row per (user_id, device_id); logout revokes only that device.
 */
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { jwtSecret, jwtExpiresIn, refreshExpiresIn } = require('../config/jwt');

const hashToken = (token) =>
    crypto.createHash('sha256').update(token).digest('hex');

const generateRefreshToken = () => crypto.randomBytes(64).toString('hex');

/** Refresh token expiry in SQL (same timezone as created_at / NOW()). */
const getRefreshIntervalSql = () => {
    const match = /^(\d+)([dhms])$/i.exec(refreshExpiresIn || '7d');
    if (!match) {
        return 'INTERVAL 7 DAY';
    }

    const value = parseInt(match[1], 10);
    const unitMap = { d: 'DAY', h: 'HOUR', m: 'MINUTE', s: 'SECOND' };
    const sqlUnit = unitMap[match[2].toLowerCase()];

    if (!sqlUnit || Number.isNaN(value)) {
        return 'INTERVAL 7 DAY';
    }

    return `INTERVAL ${value} ${sqlUnit}`;
};

// Invalidate refresh session for this device only; other devices keep working.
const revokeDeviceTokens = async (userId, deviceId) => {
    await pool.query(
        `UPDATE tokens SET revoked_at = NOW()
         WHERE user_id = ? AND device_id = ? AND revoked_at IS NULL`,
        [userId, deviceId]
    );
};

const createTokenPair = async (userId, deviceId) => {
    await revokeDeviceTokens(userId, deviceId);

    // Access token expiry is only inside the JWT (jwtExpiresIn).
    const accessToken = jwt.sign(
        { userId, deviceId },
        jwtSecret,
        { expiresIn: jwtExpiresIn }
    );

    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);
    const refreshInterval = getRefreshIntervalSql();

    // expires_at applies to the refresh token, not the JWT above.
    await pool.query(
        `INSERT INTO tokens (user_id, device_id, refresh_token_hash, expires_at)
         VALUES (?, ?, ?, DATE_ADD(NOW(), ${refreshInterval}))`,
        [userId, deviceId, refreshTokenHash]
    );

    return { accessToken, refreshToken, deviceId };
};

// Rotate refresh: issue a new pair and revoke the one that was presented (reuse → 401).
const refreshTokenPair = async (refreshToken, deviceId) => {
    const refreshTokenHash = hashToken(refreshToken);

    const [rows] = await pool.query(
        `SELECT id, user_id, device_id FROM tokens
         WHERE refresh_token_hash = ? AND device_id = ?
           AND revoked_at IS NULL AND expires_at > NOW()`,
        [refreshTokenHash, deviceId]
    );

    if (!rows.length) {
        const err = new Error('Invalid or already used refresh token');
        err.status = 401;
        throw err;
    }

    const row = rows[0];

    // Used refresh must not work again (assignment: second use returns error).
    await pool.query(
        'UPDATE tokens SET revoked_at = NOW() WHERE id = ?',
        [row.id]
    );

    return createTokenPair(row.user_id, row.device_id);
};

// DB check: logout can revoke session while JWT signature is still valid.
const isSessionActive = async (userId, deviceId) => {
    const [rows] = await pool.query(
        `SELECT id FROM tokens
         WHERE user_id = ? AND device_id = ?
           AND revoked_at IS NULL AND expires_at > NOW()`,
        [userId, deviceId]
    );
    return rows.length > 0;
};

// Logout from one device; tokens on other devices for the same user stay valid.
const logoutDevice = async (userId, deviceId) => {
    await revokeDeviceTokens(userId, deviceId);
};

module.exports = {
    createTokenPair,
    refreshTokenPair,
    isSessionActive,
    logoutDevice
};
