const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large (maximum 50 MB)' });
    }

    if (err.name === 'MulterError') {
        return res.status(400).json({ error: err.message });
    }

    const status = err.status || 500;
    const message = err.message || 'Internal server error';

    if (status >= 500) {
        console.error(err);
    }

    res.status(status).json({ error: message });
};

module.exports = errorHandler;
