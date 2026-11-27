const { GiftItem } = require('../models');

/**
 * Checks if tenant has reached their maximum allowed gifts according to their subscription plan.
 */
const checkGiftLimit = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const plan = tenant.subscription?.plan;
    const maxAllowed = plan?.maxGifts || 10;

    const currentGiftCount = await GiftItem.countDocuments({ tenant: tenant._id });

    if (currentGiftCount >= maxAllowed) {
      return res.status(403).json({
        success: false,
        error: `Plan limit reached: Your current tier (${plan?.name || 'Free'}) allows up to ${maxAllowed} gifts. Please upgrade to add more gifts.`,
        limitReached: true,
        maxAllowed,
        currentCount: currentGiftCount,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Checks if CSV export is permitted under tenant's plan.
 */
const checkCsvExportEntitlement = (req, res, next) => {
  const plan = req.tenant?.subscription?.plan;
  if (!plan || !plan.csvExport) {
    return res.status(403).json({
      success: false,
      error: 'CSV export of guest claims is available on Premium and Pro plans. Please upgrade to unlock this feature.',
      requiresUpgrade: true,
      feature: 'csvExport',
    });
  }
  next();
};

/**
 * Checks if analytics view is permitted under tenant's plan.
 */
const checkAnalyticsEntitlement = (req, res, next) => {
  const plan = req.tenant?.subscription?.plan;
  if (!plan || !plan.analyticsEnabled) {
    return res.status(403).json({
      success: false,
      error: 'Detailed visitor analytics are available on Premium and Pro plans. Please upgrade to access this feature.',
      requiresUpgrade: true,
      feature: 'analytics',
    });
  }
  next();
};

module.exports = {
  checkGiftLimit,
  checkCsvExportEntitlement,
  checkAnalyticsEntitlement,
};
