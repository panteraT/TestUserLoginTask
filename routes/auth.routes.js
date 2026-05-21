const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/signup', authController.signup);
router.post('/signin', authController.signin);
router.post('/signin/new_token', authController.refreshToken);

router.get('/info', authMiddleware, authController.info);
router.get('/logout', authMiddleware, authController.logout);

module.exports = router;
