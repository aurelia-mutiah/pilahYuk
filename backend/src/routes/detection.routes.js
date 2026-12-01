const { Router } = require('express');

const { requireAuth } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');
const detectionController = require('../controllers/detection.controller');

const router = Router();

// Urutan wajib: auth -> upload -> controller (tolak tanpa sesi sebelum menerima berkas).
router.post('/', requireAuth, upload, detectionController.create);
router.get('/:detectionId/photo', requireAuth, detectionController.getPhoto);

module.exports = router;
