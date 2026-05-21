const { v4: uuidv4 } = require('uuid');

const resolveDeviceId = (req) => {
    const fromHeader = req.headers['x-device-id'];
    const fromBody = req.body?.deviceId;
    const candidate = (fromHeader || fromBody || '').toString().trim();

    if (candidate) {
        return candidate;
    }

    return uuidv4();
};

module.exports = { resolveDeviceId };
