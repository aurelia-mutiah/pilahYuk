const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const { env } = require('./config/env');
const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const detectionRoutes = require('./routes/detection.routes');
const userRoutes = require('./routes/user.routes');
const squadRoutes = require('./routes/squad.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet());
// credentials: true disiapkan untuk cookie sesi httpOnly yang akan dibuat nanti.
if (env.corsOrigin) {
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
}
app.use(express.json());
app.use(cookieParser());

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/detections', detectionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/squads', squadRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
