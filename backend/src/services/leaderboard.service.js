const { AppError } = require('../utils/AppError');
const leaderboardRepository = require('../repositories/leaderboard.repository');

const DEFAULT_PERIOD = 'weekly';
const LIMIT = 50;
// Nilai null = allTime (tanpa filter tanggal).
const PERIOD_DAYS = { weekly: 7, monthly: 30, allTime: null };

const badRequest = () => new AppError(400, 'BAD_REQUEST', 'Permintaan tidak valid');

const getLeaderboard = async (period) => {
  const chosen = period === undefined || period === '' ? DEFAULT_PERIOD : period;
  if (typeof chosen !== 'string' || !Object.hasOwn(PERIOD_DAYS, chosen)) throw badRequest();

  const rankings = await leaderboardRepository.rankSquads({
    sinceDays: PERIOD_DAYS[chosen],
    limit: LIMIT,
  });
  return { period: chosen, rankings };
};

module.exports = { getLeaderboard };
