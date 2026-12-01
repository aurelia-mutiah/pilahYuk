const historyService = require('../services/history.service');

const getHistory = async (req, res, next) => {
  try {
    const result = await historyService.getHistory(req.user.id, {
      page: req.query.page,
      limit: req.query.limit,
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const result = await historyService.getStats(req.user.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { getHistory, getStats };
