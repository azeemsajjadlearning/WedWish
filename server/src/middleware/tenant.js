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

const jwt = require('jsonwebtoken');

/**
 * Resolves a public wedding tenant by its unique slug.
 * Used for public registry viewing and guest gift claiming.
 * Supports owner preview mode for unpublished registries.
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

    const cleanSlug = slug.toLowerCase().trim();
    // Escape regex special chars
    const escapedSlug = cleanSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const tenant = await WeddingTenant.findOne({
      slug: { $regex: new RegExp(`^${escapedSlug}$`, 'i') },
      status: { $ne: 'deleted' },
    }).populate({
      path: 'subscription',
      populate: { path: 'plan' },
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        error: 'Wedding registry not found. Please verify the URL link.',
        isNotFound: true,
      });
    }

    if (tenant.status === 'suspended') {
      return res.status(403).json({
        success: false,
        error: 'This wedding registry has been suspended. Please contact support.',
      });
    }

    // If wedding is not published, allow owner preview if authenticated
    if (!tenant.isPublished) {
      let isOwner = false;
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : req.cookies?.token;

      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          if (decoded && tenant.owner && tenant.owner.toString() === decoded.id) {
            isOwner = true;
          }
        } catch {
          // invalid or expired token
        }
      }

      if (!isOwner) {
        return res.status(404).json({
          success: false,
          error: 'This wedding registry is currently unpublished by the couple.',
          isUnpublished: true,
        });
      }

      req.isOwnerPreview = true;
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
