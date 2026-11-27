const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');

// All platform admin endpoints require platform_admin role
router.use(authenticate, requireRole('platform_admin'));

router.get('/dashboard', adminController.getAdminDashboard);
router.get('/tenants', adminController.getTenants);
router.patch('/tenants/:id/status', adminController.updateTenantStatus);
router.get('/subscriptions', adminController.getSubscriptions);
router.get('/payments', adminController.getPayments);
router.get('/plans', adminController.getPlans);
router.put('/plans/:id', adminController.updatePlan);
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

module.exports = router;
