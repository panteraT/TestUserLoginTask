const fs = require('fs').promises;
const path = require('path');
const { pool } = require('../config/database');

const extractFileMeta = (file) => {
    const ext = path.extname(file.originalname).replace('.', '') || '';
    return {
        originalName: file.originalname,
        extension: ext,
        mimeType: file.mimetype,
        size: file.size,
        storagePath: file.path
    };
};

const saveFileRecord = async (userId, fileOrMeta) => {
    const meta = fileOrMeta.originalname
        ? extractFileMeta(fileOrMeta)
        : fileOrMeta;

    const [result] = await pool.query(
        `INSERT INTO files (user_id, original_name, extension, mime_type, size, storage_path)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
            userId,
            meta.originalName,
            meta.extension,
            meta.mimeType,
            meta.size,
            meta.storagePath
        ]
    );

    return getFileById(result.insertId, userId);
};

const getFileById = async (fileId, userId) => {
    const [rows] = await pool.query(
        `SELECT id, user_id, original_name, extension, mime_type, size, storage_path, uploaded_at
         FROM files WHERE id = ? AND user_id = ?`,
        [fileId, userId]
    );

    if (!rows.length) {
        return null;
    }

    const row = rows[0];
    return {
        id: row.id,
        name: row.original_name,
        extension: row.extension,
        mimeType: row.mime_type,
        size: row.size,
        uploadedAt: row.uploaded_at,
        storagePath: row.storage_path
    };
};

const listFiles = async (userId, page, listSize, offset) => {
    const [countRows] = await pool.query(
        'SELECT COUNT(*) AS total FROM files WHERE user_id = ?',
        [userId]
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
        `SELECT id, original_name, extension, mime_type, size, uploaded_at
         FROM files WHERE user_id = ?
         ORDER BY uploaded_at DESC
         LIMIT ? OFFSET ?`,
        [userId, listSize, offset]
    );

    const files = rows.map((row) => ({
        id: row.id,
        name: row.original_name,
        extension: row.extension,
        mimeType: row.mime_type,
        size: row.size,
        uploadedAt: row.uploaded_at
    }));

    return {
        page,
        listSize,
        total,
        totalPages: Math.ceil(total / listSize) || 1,
        files
    };
};

const deleteFile = async (fileId, userId) => {
    const file = await getFileById(fileId, userId);
    if (!file) {
        return null;
    }

    await pool.query('DELETE FROM files WHERE id = ? AND user_id = ?', [fileId, userId]);

    try {
        await fs.unlink(file.storagePath);
    } catch {
        // file may already be missing on disk
    }

    return file;
};

const updateFile = async (fileId, userId, newFile) => {
    const existing = await getFileById(fileId, userId);
    if (!existing) {
        return null;
    }

    const meta = extractFileMeta(newFile);

    await pool.query(
        `UPDATE files
         SET original_name = ?, extension = ?, mime_type = ?, size = ?, storage_path = ?, uploaded_at = NOW()
         WHERE id = ? AND user_id = ?`,
        [
            meta.originalName,
            meta.extension,
            meta.mimeType,
            meta.size,
            meta.storagePath,
            fileId,
            userId
        ]
    );

    try {
        await fs.unlink(existing.storagePath);
    } catch {
        // ignore
    }

    return getFileById(fileId, userId);
};

module.exports = {
    extractFileMeta,
    saveFileRecord,
    getFileById,
    listFiles,
    deleteFile,
    updateFile
};
