const {
  User,
  WeddingTenant,
  Subscription,
  Plan,
  Payment,
  PaymentWebhookEvent,
  PlatformSettings,
  ActivityLog,
} = require('../models');
const { logActivity } = require('../services/auditService');

/**
 * Super Admin Dashboard Overview
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalCouples,
      totalUsers,
      allSubscriptions,
      allPayments,
      recentUsers,
      plans,
    ] = await Promise.all([
      WeddingTenant.countDocuments({ status: { $ne: 'deleted' } }),
      User.countDocuments({ isActive: true }),
      Subscription.find({ status: 'active' }).populate('plan'),
      Payment.find(),
      User.find().sort({ createdAt: -1 }).limit(10).select('-passwordHash'),
      Plan.find(),
    ]);

    // Calculate plan tier counts
    const planCounts = {
      free: 0,
      premium: 0,
      pro: 0,
    };

    allSubscriptions.forEach((sub) => {
      const slug = sub.plan?.slug;
      if (slug && planCounts[slug] !== undefined) {
        planCounts[slug] += 1;
      }
    });

    // Calculate revenue
    const successfulPayments = allPayments.filter((p) => p.status === 'successful');
    const failedPayments = allPayments.filter((p) => p.status === 'failed');
    const totalRevenue = successfulPayments.reduce((acc, p) => acc + (p.amount || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalCouples,
          totalUsers,
          activeSubscriptions: allSubscriptions.length,
          freeUsers: planCounts.free,
          premiumUsers: planCounts.premium,
          proUsers: planCounts.pro,
          totalRevenue,
          totalPayments: allPayments.length,
          successfulPayments: successfulPayments.length,
          failedPayments: failedPayments.length,
        },
        plans,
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
      .populate({
        path: 'subscription',
        populate: { path: 'plan' },
      })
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
 * Subscriptions & Payments
 */
const getSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('tenant', 'slug brideName groomName')
      .populate('plan')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      data: {
        subscriptions,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('user', 'name email')
      .populate('tenant', 'slug brideName groomName')
      .populate('plan')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      data: {
        payments,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Plans Management
 */
const getPlans = async (req, res, next) => {
  try {
    const plans = await Plan.find().sort({ sortOrder: 1 });
    return res.status(200).json({
      success: true,
      data: { plans },
    });
  } catch (error) {
    next(error);
  }
};

const updatePlan = async (req, res, next) => {
  try {
    const { id } = req.params;
    const plan = await Plan.findByIdAndUpdate(id, { $set: req.body }, { new: true });

    if (!plan) {
      return res.status(404).json({ success: false, error: 'Plan not found.' });
    }

    await logActivity({
      user: req.user._id,
      action: 'PLAN_UPDATED',
      category: 'admin',
      details: { planSlug: plan.slug },
      req,
    });

    return res.status(200).json({
      success: true,
      message: `Plan "${plan.name}" updated successfully.`,
      data: { plan },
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
  getSubscriptions,
  getPayments,
  getPlans,
  updatePlan,
  getSettings,
  updateSettings,
};
