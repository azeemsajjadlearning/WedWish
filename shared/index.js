module.exports = {
  CATEGORIES: [
    'Kitchen & Dining',
    'Home Appliances',
    'Home Decor',
    'Travel & Experiences',
    'Electronics',
    'Other'
  ],
  // 100% Free - All features completely unlocked
  PLAN_LIMITS: {
    free: {
      maxGifts: 10000,
      maxImages: 10000,
      customSlug: true,
      analyticsEnabled: true,
      qrDownloadEnabled: true,
      customBranding: true,
      csvExport: true
    }
  },
  TENANT_STATUS: {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
    DELETED: 'deleted'
  },
  USER_ROLES: {
    USER: 'user',
    PLATFORM_ADMIN: 'platform_admin'
  }
};
