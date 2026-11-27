const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const { authenticate } = require('../middleware/auth');
const { resolveTenant } = require('../middleware/tenant');
const { checkCsvExportEntitlement } = require('../middleware/entitlements');

router.get('/', authenticate, resolveTenant, claimController.getClaims);
router.get('/export', authenticate, resolveTenant, checkCsvExportEntitlement, claimController.exportClaimsCSV);

module.exports = router;
