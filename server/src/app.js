const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const env = require('./config/env');

const app = express();

// Security Headers & Content Security Policy
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        connectSrc: ["'self'", "https:", "wss:", "http://localhost:*", "ws://localhost:*"],
        frameSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
  })
);

// Permissions Policy: explicitly permit unload to prevent browser extension and DevTools inspector violations
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'unload=*');
  next();
});

// Auto-connect database and auto-seed on demand (essential for serverless & Vercel Services)
const { connectDB } = require('./config/db');
let isSeeded = false;
app.use(async (req, res, next) => {
  try {
    await connectDB();
    if (!isSeeded) {
      try {
        const { seedPlans, seedAdmin, seedSettings } = require('./scripts/seed');
        await seedPlans();
        await seedSettings();
        if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
          await seedAdmin();
        }
        isSeeded = true;
      } catch (seedErr) {
        console.warn('Auto-seed check note:', seedErr.message);
      }
    }
    next();
  } catch (err) {
    console.error('Database connection error:', err.message);
    return res.status(500).json({
      success: false,
      error: 'Database connection failed. Please ensure MONGODB_URI is configured.',
    });
  }
});

// CORS configuration: Support development and production origins
const allowedOrigins = [
  env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser(env.COOKIE_SECRET));

// Logging
if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// API version 1 routes
app.use('/api/v1', routes);

const path = require('path');
const fs = require('fs');

// Serve compiled static assets directly
app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  maxAge: '1y',
  immutable: true,
}));

// 404 Handler for unrecognized API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// SPA fallback for all web pages (/w/:slug, /dashboard, /login, etc.)
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  return res.status(200).send(`<!doctype html><html><head><meta http-equiv="refresh" content="0; url=/" /></head><body>Redirecting to Wedding Registry...</body></html>`);
});

// Centralized error handling middleware
app.use(errorHandler);

module.exports = app;
