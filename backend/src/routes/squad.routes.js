const { Router } = require('express');

const { requireAuth } = require('../middlewares/auth');
const squadController = require('../controllers/squad.controller');

const router = Router();

router.post('/', requireAuth, squadController.create);
// Harus sebelum '/:squadId' agar "join" tidak dibaca sebagai id.
router.post('/join', requireAuth, squadController.join);
router.get('/:squadId', requireAuth, squadController.getDetail);

module.exports = router;
