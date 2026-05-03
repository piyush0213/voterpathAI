/**
 * VoterPath AI — Express Server Entry Point
 * 
 * Central server that proxies all Google API calls, keeping API keys secure.
 * Includes security headers, rate limiting, CORS, and request logging.
 */

require('dotenv').config({ path: '../.env.example' });

// Also try loading from root .env if it exists
const path = require('path');
const fs = require('fs');
const rootEnv = path.join(__dirname, '..', '.env');
if (fs.existsSync(rootEnv)) {
  require('dotenv').config({ path: rootEnv });
}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Route modules
const chatRoutes = require('./routes/chat');
const translateRoutes = require('./routes/translate');
const mapsRoutes = require('./routes/maps');
const calendarRoutes = require('./routes/calendar');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Security Headers ───────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // Disable CSP for development flexibility
}));

// ─── Request Logging ────────────────────────────────────────
app.use(morgan('dev'));

// ─── CORS Configuration ────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Body Parsing ───────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Global Rate Limiter ────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute globally
  message: { error: 'Too many requests. Please try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// ─── API Routes ─────────────────────────────────────────────
app.use('/api/chat', chatRoutes);
app.use('/api/translate', translateRoutes);
app.use('/api/maps', mapsRoutes);
app.use('/api/calendar', calendarRoutes);

// ─── Health Check ───────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'VoterPath AI Server',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// ─── 404 Handler ────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// ─── Global Error Handler ───────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});

// ─── Start Server ───────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🗳️  VoterPath AI Server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   POST /api/chat         — Gemini AI chat`);
  console.log(`   POST /api/translate     — Google Translate`);
  console.log(`   GET  /api/maps/geocode  — Maps geocoding`);
  console.log(`   GET  /api/maps/places   — Places search`);
  console.log(`   POST /api/calendar/create — Calendar event`);
  console.log(`   GET  /api/health        — Health check\n`);
});

module.exports = app;
