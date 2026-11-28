const express = require('express');
const router = express.Router();
const giftController = require('../controllers/giftController');
const { authenticate } = require('../middleware/auth');
const { resolveTenant } = require('../middleware/tenant');
const { checkGiftLimit } = require('../middleware/entitlements');

// Public/onboarding product link preview helper
router.post('/preview-link', giftController.previewLink);

// Couple private registry endpoints (prefixed /api/v1/gifts)
router.get('/', authenticate, resolveTenant, giftController.getTenantGifts);
router.post('/', authenticate, resolveTenant, checkGiftLimit, giftController.createGift);
router.put('/:id', authenticate, resolveTenant, giftController.updateGift);
router.delete('/:id', authenticate, resolveTenant, giftController.deleteGift);
router.patch('/:id/release', authenticate, resolveTenant, giftController.releaseClaim);

module.exports = router;
