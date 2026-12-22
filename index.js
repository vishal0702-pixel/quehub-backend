const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const express = require('express');
const cookieParser = require('cookie-parser');
const main = require('./config/db');
const redisclient = require('./config/redis_db');

const userAuthrouter = require('./routes/userauth');
const yearrouter = require('./routes/yearoption');
const subjectroutes = require('./routes/subjectroute');
const chapterroutes = require('./routes/chapter');
const topicsroute = require('./routes/topicsroute');
const pyqroutes = require('./routes/pyqroutes');
const aisupportroute = require('./routes/aisupport');

const app = express();

app.set('trust proxy', 1);

const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    'http://localhost:5173',
    'http://localhost:5174',
    'https://quehub-frontend.vercel.app',
    ...envOrigins,
  ])
);

/* CORS & Preflight Middleware */
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  next();
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* Health check (does not require DB/Redis) */
app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'QueHUB API' });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

/* Ensure DB & Redis are connected before handling API routes (serverless-safe) */
let initPromise = null;
const ensureConnections = async () => {
  if (!initPromise) {
    initPromise = (async () => {
      await main();
      try {
        await redisclient.connectRedis();
      } catch (redisErr) {
        console.error('Redis connection warning:', redisErr.message);
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
};

app.use(async (req, res, next) => {
  try {
    await ensureConnections();
    next();
  } catch (err) {
    console.error('Initialization error:', err.message);
    return res.status(503).json({ message: 'Service temporarily unavailable. Please try again.' });
  }
});

app.use('/user', userAuthrouter);
app.use('/year', yearrouter);
app.use('/subject', subjectroutes);
app.use('/chapter', chapterroutes);
app.use('/topics', topicsroute);
app.use('/pyq', pyqroutes);
app.use('/ai', aisupportroute);

/* 404 handler */
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

/* Global error handler */
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.message);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

if (require.main === module && !process.env.VERCEL) {
  const PORT = process.env.PORT || process.env.PORT_NUMBER || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QueHUB API running on http://localhost:${PORT}`);
    ensureConnections()
      .then(() => {
        console.log('Database connected successfully');
        if (redisclient.isOpen) {
          console.log('Redis connected successfully');
        }
      })
      .catch((err) => {
        console.error('Database connection failed:', err.message);
      });
  });
}

module.exports = app;
