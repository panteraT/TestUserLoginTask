const bcrypt = require('bcrypt');
const { pool } = require('../config/database');

const SALT_ROUNDS = 10;

const findByIdentifier = async (identifier) => {
    const [rows] = await pool.query(
        'SELECT id, identifier, password_hash FROM users WHERE identifier = ?',
        [identifier]
    );
    return rows[0] || null;
};

const createUser = async (identifier, password) => {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const [result] = await pool.query(
        'INSERT INTO users (identifier, password_hash) VALUES (?, ?)',
        [identifier, passwordHash]
    );

    return { id: result.insertId, identifier };
};

const verifyPassword = async (plainPassword, passwordHash) =>
    bcrypt.compare(plainPassword, passwordHash);

const getUserIdentifier = async (userId) => {
    const [rows] = await pool.query(
        'SELECT identifier FROM users WHERE id = ?',
        [userId]
    );
    return rows[0]?.identifier || null;
};

module.exports = {
    findByIdentifier,
    createUser,
    verifyPassword,
    getUserIdentifier
};
