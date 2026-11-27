/**
 * Centralized Entitlement Middleware
 * WedWish is a 100% Free platform: all features, gifts, analytics, and exports are freely unlocked.
 */

const checkGiftLimit = (req, res, next) => {
  // Completely free and unlocked
  next();
};

const checkCsvExportEntitlement = (req, res, next) => {
  // Completely free and unlocked for all couples
  next();
};

const checkAnalyticsEntitlement = (req, res, next) => {
  // Completely free and unlocked for all couples
  next();
};

module.exports = {
  checkGiftLimit,
  checkCsvExportEntitlement,
  checkAnalyticsEntitlement,
};
