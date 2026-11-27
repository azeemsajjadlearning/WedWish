const { ActivityLog } = require('../models');

const logActivity = async ({ tenant, user, action, category = 'gift', details = {}, req }) => {
  try {
    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || '';
    const userAgent = req?.headers?.['user-agent'] || '';

    await ActivityLog.create({
      tenant: tenant || null,
      user: user || null,
      action,
      category,
      details,
      ipAddress,
      userAgent,
    });
  } catch (err) {
    console.error('Failed to write audit activity log:', err.message);
  }
};

module.exports = { logActivity };
