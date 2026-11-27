const {
  User,
  WeddingTenant,
  GiftItem,
  PlatformSettings,
  ActivityLog,
} = require('../models');
const { logActivity } = require('../services/auditService');

/**
 * Super Admin Dashboard Overview (100% Free Platform)
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalCouples,
      totalUsers,
      totalGifts,
      claimedGifts,
      recentUsers,
    ] = await Promise.all([
      WeddingTenant.countDocuments({ status: { $ne: 'deleted' } }),
      User.countDocuments({ isActive: true }),
      GiftItem.countDocuments(),
      GiftItem.countDocuments({ isClaimed: true }),
      User.find().sort({ createdAt: -1 }).limit(10).select('-passwordHash'),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalCouples,
          totalUsers,
          totalGifts,
          claimedGifts,
          availableGifts: Math.max(0, totalGifts - claimedGifts),
        },
        recentUsers,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Tenants Management
 */
const getTenants = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;

    const query = { status: { $ne: 'deleted' } };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { slug: { $regex: search, $options: 'i' } },
        { brideName: { $regex: search, $options: 'i' } },
        { groomName: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await WeddingTenant.countDocuments(query);

    const tenants = await WeddingTenant.find(query)
      .populate('owner', 'name email phone createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    return res.status(200).json({
      success: true,
      data: {
        tenants,
        pagination: {
          total,
          page: parseInt(page, 10),
          pages: Math.ceil(total / parseInt(limit, 10)) || 1,
          limit: parseInt(limit, 10),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateTenantStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'suspended', 'deleted'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Allowed: active, suspended, deleted.',
      });
    }

    const tenant = await WeddingTenant.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).populate('owner', 'name email');

    if (!tenant) {
      return res.status(404).json({ success: false, error: 'Tenant not found.' });
    }

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: `TENANT_STATUS_CHANGED_TO_${status.toUpperCase()}`,
      category: 'admin',
      details: { tenantSlug: tenant.slug, newStatus: status },
      req,
    });

    return res.status(200).json({
      success: true,
      message: `Tenant "${tenant.slug}" status updated to ${status}.`,
      data: {
        tenant,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Platform Settings
 */
const getSettings = async (req, res, next) => {
  try {
    let settings = await PlatformSettings.findOne();
    if (!settings) {
      settings = await PlatformSettings.create({});
    }
    return res.status(200).json({
      success: true,
      data: { settings },
    });
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    let settings = await PlatformSettings.findOne();
    if (!settings) {
      settings = await PlatformSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }

    await logActivity({
      user: req.user._id,
      action: 'PLATFORM_SETTINGS_UPDATED',
      category: 'admin',
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Platform settings updated successfully.',
      data: { settings },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getTenants,
  updateTenantStatus,
  getSettings,
  updateSettings,
};
