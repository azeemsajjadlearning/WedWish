const express = require('express');
const router = express.Router();
const weddingController = require('../controllers/weddingController');
const giftController = require('../controllers/giftController');
const { authenticate } = require('../middleware/auth');
const { resolveTenant, resolvePublicTenant } = require('../middleware/tenant');
const { claimLimiter } = require('../middleware/rateLimiter');
const upload = require('../middleware/upload');

// Onboarding: create new wedding tenant workspace
router.post('/onboarding', authenticate, weddingController.completeOnboarding);

// Authenticated couple endpoints
router.get('/me', authenticate, resolveTenant, weddingController.getMyWedding);
router.put('/me', authenticate, resolveTenant, weddingController.updateMyWedding);
router.put('/me/publish', authenticate, resolveTenant, weddingController.togglePublish);
router.post('/upload-cover', authenticate, resolveTenant, upload.single('cover'), weddingController.uploadCover);

// Public wedding registry endpoints
router.get('/:slug', resolvePublicTenant, weddingController.getPublicWedding);
router.get('/:slug/gifts', resolvePublicTenant, giftController.getPublicGifts);
router.post('/:slug/gifts/:giftId/claim', resolvePublicTenant, claimLimiter, giftController.claimGift);

module.exports = router;
