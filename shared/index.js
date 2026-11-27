module.exports = {
  CATEGORIES: [
    'Kitchen & Dining',
    'Home Appliances',
    'Home Decor',
    'Travel & Experiences',
    'Electronics',
    'Other'
  ],
  PLAN_TIERS: {
    FREE: 'free',
    PREMIUM: 'premium',
    PRO: 'pro'
  },
  PLAN_LIMITS: {
    free: {
      maxGifts: 10,
      maxImages: 10,
      customSlug: false,
      analyticsEnabled: false,
      qrDownloadEnabled: true,
      customBranding: false,
      csvExport: false
    },
    premium: {
      maxGifts: 50,
      maxImages: 50,
      customSlug: true,
      analyticsEnabled: true,
      qrDownloadEnabled: true,
      customBranding: false,
      csvExport: true
    },
    pro: {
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
