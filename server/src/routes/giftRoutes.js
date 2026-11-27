const express = require('express');
const router = express.Router();
const giftController = require('../controllers/giftController');
const { authenticate } = require('../middleware/auth');
const { resolveTenant, resolvePublicTenant } = require('../middleware/tenant');
const { checkGiftLimit } = require('../middleware/entitlements');
const { claimLimiter } = require('../middleware/rateLimiter');
const upload = require('../middleware/upload');

// Public wedding registry gift endpoints (prefixed /api/v1/weddings in app.js)
// GET /api/v1/weddings/:slug/gifts
// POST /api/v1/weddings/:slug/gifts/:giftId/claim

// Couple private registry endpoints (prefixed /api/v1/gifts)
router.get('/', authenticate, resolveTenant, giftController.getTenantGifts);
router.post('/', authenticate, resolveTenant, checkGiftLimit, giftController.createGift);
router.put('/:id', authenticate, resolveTenant, giftController.updateGift);
router.delete('/:id', authenticate, resolveTenant, giftController.deleteGift);
router.patch('/:id/release', authenticate, resolveTenant, giftController.releaseClaim);
router.post('/upload-image', authenticate, resolveTenant, upload.single('image'), giftController.uploadGiftImage);

module.exports = router;
