const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const { authenticate } = require('../middleware/auth');
const { resolveTenant } = require('../middleware/tenant');

// Public plans catalog
router.get('/plans', billingController.getPlans);

// Authenticated tenant billing endpoints
router.get('/subscription', authenticate, resolveTenant, billingController.getSubscription);
router.post('/checkout', authenticate, resolveTenant, billingController.checkout);
router.post('/verify', authenticate, resolveTenant, billingController.verifyPayment);
router.post('/cancel', authenticate, resolveTenant, billingController.cancelSubscription);
router.get('/history', authenticate, resolveTenant, billingController.getBillingHistory);

module.exports = router;
