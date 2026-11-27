const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');
const { resolveTenant } = require('../middleware/tenant');

router.get('/overview', authenticate, resolveTenant, dashboardController.getOverview);
router.get('/analytics', authenticate, resolveTenant, dashboardController.getAnalytics);
router.get('/activity', authenticate, resolveTenant, dashboardController.getActivity);

module.exports = router;
