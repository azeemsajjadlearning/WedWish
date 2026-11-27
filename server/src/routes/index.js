const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const weddingRoutes = require('./weddingRoutes');
const giftRoutes = require('./giftRoutes');
const claimRoutes = require('./claimRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const adminRoutes = require('./adminRoutes');

router.use('/auth', authRoutes);
router.use('/weddings', weddingRoutes);
router.use('/gifts', giftRoutes);
router.use('/claims', claimRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/platform-admin', adminRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'WedWish Free Multi-Tenant API',
    version: '1.0.0',
  });
});

module.exports = router;
