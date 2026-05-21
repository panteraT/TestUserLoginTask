const fileService = require('../services/fileService');
const { parsePagination } = require('../utils/pagination');

const upload = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file provided (field: file)' });
        }

        const record = await fileService.saveFileRecord(req.user.id, req.file);

        res.status(201).json({
            message: 'File uploaded successfully',
            file: {
                id: record.id,
                name: record.name,
                extension: record.extension,
                mimeType: record.mimeType,
                size: record.size,
                uploadedAt: record.uploadedAt
            }
        });
    } catch (err) {
        next(err);
    }
};

const list = async (req, res, next) => {
    try {
        const { page, listSize, offset } = parsePagination(req.query);
        const result = await fileService.listFiles(req.user.id, page, listSize, offset);
        res.json(result);
    } catch (err) {
        next(err);
    }
};

const getOne = async (req, res, next) => {
    try {
        const file = await fileService.getFileById(req.params.id, req.user.id);

        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.json({
            id: file.id,
            name: file.name,
            extension: file.extension,
            mimeType: file.mimeType,
            size: file.size,
            uploadedAt: file.uploadedAt
        });
    } catch (err) {
        next(err);
    }
};

const download = async (req, res, next) => {
    try {
        const file = await fileService.getFileById(req.params.id, req.user.id);

        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.download(file.storagePath, file.name, (err) => {
            if (err && !res.headersSent) {
                next(err);
            }
        });
    } catch (err) {
        next(err);
    }
};

const update = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No new file provided (field: file)' });
        }

        const updated = await fileService.updateFile(req.params.id, req.user.id, req.file);

        if (!updated) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.json({
            message: 'File updated successfully',
            file: {
                id: updated.id,
                name: updated.name,
                extension: updated.extension,
                mimeType: updated.mimeType,
                size: updated.size,
                uploadedAt: updated.uploadedAt
            }
        });
    } catch (err) {
        next(err);
    }
};

const remove = async (req, res, next) => {
    try {
        const deleted = await fileService.deleteFile(req.params.id, req.user.id);

        if (!deleted) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.json({ message: 'File deleted successfully', id: deleted.id });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    upload,
    list,
    getOne,
    download,
    update,
    remove
};
