require('dotenv').config();

module.exports = {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '10m',
    refreshExpiresIn: process.env.REFRESH_EXPIRES_IN || '7d'
};
