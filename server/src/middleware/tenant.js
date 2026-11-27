const { WeddingTenant, Subscription } = require('../models');

/**
 * Resolves the authenticated user's WeddingTenant.
 * Strictly guarantees multi-tenant isolation: every tenant query is scoped to req.user._id!
 */
const resolveTenant = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'User authentication required to access wedding workspace.',
      });
    }

    const tenant = await WeddingTenant.findOne({
      owner: req.user._id,
      status: { $ne: 'deleted' },
    }).populate({
      path: 'subscription',
      populate: { path: 'plan' },
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        error: 'Wedding tenant workspace not found. Please complete wedding onboarding.',
        needsOnboarding: true,
      });
    }

    if (tenant.status === 'suspended') {
      return res.status(403).json({
        success: false,
        error: 'This wedding workspace has been suspended. Please contact WedWish platform support.',
      });
    }

    req.tenant = tenant;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Resolves a public wedding tenant by its unique slug.
 * Used for public registry viewing and guest gift claiming.
 */
const resolvePublicTenant = async (req, res, next) => {
  try {
    const { slug } = req.params;
    if (!slug) {
      return res.status(400).json({
        success: false,
        error: 'Wedding registry slug is required.',
      });
    }

    const tenant = await WeddingTenant.findOne({
      slug: slug.toLowerCase().trim(),
      status: 'active',
      isPublished: true,
    }).populate({
      path: 'subscription',
      populate: { path: 'plan' },
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        error: 'Wedding registry not found or is currently private.',
      });
    }

    req.publicTenant = tenant;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  resolveTenant,
  resolvePublicTenant,
};
