const express = require('express');
const upload = require('../config/multer');
const authMiddleware = require('../middleware/auth');
const fileController = require('../controllers/fileController');

const router = express.Router();

router.use(authMiddleware);

router.post('/upload', upload.single('file'), fileController.upload);
router.get('/list', fileController.list);
router.get('/download/:id', fileController.download);
router.delete('/delete/:id', fileController.remove);
router.put('/update/:id', upload.single('file'), fileController.update);
router.get('/:id', fileController.getOne);

module.exports = router;
