const { Router } = require('express');

const { requireAuth } = require('../middlewares/auth');
const userController = require('../controllers/user.controller');

const router = Router();

router.get('/me/history', requireAuth, userController.getHistory);
router.get('/me/stats', requireAuth, userController.getStats);

module.exports = router;
