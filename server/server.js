const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { validateEnv, PORT, CLIENT_ORIGIN } = require('./config/env');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

validateEnv();

const app = express();

app.use(helmet());
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/threats', require('./routes/threatRoutes'));
app.use('/api/incidents', require('./routes/incidentRoutes'));
app.use('/api/vulnerabilities', require('./routes/vulnerabilityRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use(errorHandler);

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`CSTAS API server running on port ${PORT}`);
  });
}

startServer();
