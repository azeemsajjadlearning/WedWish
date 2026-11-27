const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const weddingRoutes = require('./weddingRoutes');
const giftRoutes = require('./giftRoutes');
const claimRoutes = require('./claimRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const billingRoutes = require('./billingRoutes');
const adminRoutes = require('./adminRoutes');
const webhookRoutes = require('./webhookRoutes');

router.use('/auth', authRoutes);
router.use('/weddings', weddingRoutes);
router.use('/gifts', giftRoutes);
router.use('/claims', claimRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/billing', billingRoutes);
router.use('/platform-admin', adminRoutes);
router.use('/webhooks', webhookRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'WedWish Multi-Tenant API',
    version: '1.0.0',
  });
});

module.exports = router;
