const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9]{10,15}$/;

const isEmail = (value) => EMAIL_REGEX.test(value);
const isPhone = (value) => PHONE_REGEX.test(value.replace(/[\s\-()]/g, ''));

const validateIdentifier = (id) => {
    if (!id || typeof id !== 'string') {
        return {
            valid: false,
            message: 'id is required and must be an email or phone number'
        };
    }

    const trimmed = id.trim();

    if (isEmail(trimmed)) {
        return { valid: true, normalized: trimmed.toLowerCase(), type: 'email' };
    }

    const phoneCandidate = trimmed.replace(/[\s\-()]/g, '');
    if (isPhone(phoneCandidate)) {
        return { valid: true, normalized: phoneCandidate, type: 'phone' };
    }

    return {
        valid: false,
        message: 'Invalid id format: use email or phone number'
    };
};

module.exports = { validateIdentifier };
