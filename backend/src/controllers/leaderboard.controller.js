const leaderboardService = require('../services/leaderboard.service');

const get = async (req, res, next) => {
  try {
    // Array/objek (mis. ?period=a&period=b) diteruskan apa adanya dan ditolak service (400).
    const result = await leaderboardService.getLeaderboard(req.query.period);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { get };
