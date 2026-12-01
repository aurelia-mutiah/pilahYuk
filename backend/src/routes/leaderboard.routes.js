const { Router } = require('express');

const { requireAuth } = require('../middlewares/auth');
const leaderboardController = require('../controllers/leaderboard.controller');

const router = Router();

router.get('/', requireAuth, leaderboardController.get);

module.exports = router;
