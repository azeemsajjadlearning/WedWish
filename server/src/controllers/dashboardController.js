const { GiftItem, ActivityLog, WeddingTenant } = require('../models');

const getOverview = async (req, res, next) => {
  try {
    const tenant = req.tenant;

    const [allGifts, recentClaims, recentActivities] = await Promise.all([
      GiftItem.find({ tenant: tenant._id }),
      GiftItem.find({ tenant: tenant._id, isClaimed: true })
        .sort({ 'claimedBy.claimedAt': -1 })
        .limit(5),
      ActivityLog.find({ tenant: tenant._id })
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const totalGifts = allGifts.length;
    const claimedGifts = allGifts.filter((g) => g.isClaimed).length;
    const availableGifts = totalGifts - claimedGifts;

    const totalRegistryValue = allGifts.reduce((sum, g) => sum + (g.estimatedPrice || 0), 0);
    const claimedRegistryValue = allGifts
      .filter((g) => g.isClaimed)
      .reduce((sum, g) => sum + (g.estimatedPrice || 0), 0);

    const blessings = allGifts
      .filter((g) => g.isClaimed && g.claimedBy?.blessingMessage)
      .map((g) => ({
        giftTitle: g.title,
        guestName: g.claimedBy.guestName,
        message: g.claimedBy.blessingMessage,
        date: g.claimedBy.claimedAt,
      }))
      .slice(0, 5);

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalGifts,
          availableGifts,
          claimedGifts,
          totalRegistryValue,
          claimedRegistryValue,
          viewsCount: tenant.viewsCount || 0,
          claimRate: totalGifts > 0 ? Math.round((claimedGifts / totalGifts) * 100) : 0,
        },
        subscription: {
          planName: tenant.subscription?.plan?.name || 'Free',
          planSlug: tenant.subscription?.plan?.slug || 'free',
          status: tenant.subscription?.status || 'active',
          maxGifts: tenant.subscription?.plan?.maxGifts || 10,
          features: {
            customSlug: Boolean(tenant.subscription?.plan?.customSlug),
            analyticsEnabled: Boolean(tenant.subscription?.plan?.analyticsEnabled),
            customBranding: Boolean(tenant.subscription?.plan?.customBranding),
            csvExport: Boolean(tenant.subscription?.plan?.csvExport),
          },
        },
        recentClaims: recentClaims.map((item) => ({
          giftId: item._id,
          title: item.title,
          guestName: item.claimedBy?.guestName,
          guestPhone: item.claimedBy?.guestPhone,
          claimedAt: item.claimedBy?.claimedAt,
          estimatedPrice: item.estimatedPrice,
          category: item.category,
        })),
        blessings,
        recentActivities: recentActivities.map((act) => ({
          action: act.action,
          category: act.category,
          details: act.details,
          date: act.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const plan = tenant.subscription?.plan;
    const isAnalyticsUnlocked = Boolean(plan?.analyticsEnabled);

    const allGifts = await GiftItem.find({ tenant: tenant._id });

    // Category breakdown
    const categoryCounts = {};
    const categories = [
      'Kitchen & Dining',
      'Home Appliances',
      'Home Decor',
      'Travel & Experiences',
      'Electronics',
      'Other',
    ];

    categories.forEach((cat) => {
      categoryCounts[cat] = { total: 0, claimed: 0, value: 0 };
    });

    allGifts.forEach((g) => {
      const cat = g.category || 'Other';
      if (!categoryCounts[cat]) {
        categoryCounts[cat] = { total: 0, claimed: 0, value: 0 };
      }
      categoryCounts[cat].total += 1;
      categoryCounts[cat].value += g.estimatedPrice || 0;
      if (g.isClaimed) {
        categoryCounts[cat].claimed += 1;
      }
    });

    const categoryBreakdown = Object.keys(categoryCounts).map((cat) => ({
      category: cat,
      total: categoryCounts[cat].total,
      claimed: categoryCounts[cat].claimed,
      value: categoryCounts[cat].value,
    }));

    // Daily claim timeline (last 7-14 days)
    const timelineMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      timelineMap[key] = 0;
    }

    allGifts.forEach((g) => {
      if (g.isClaimed && g.claimedBy?.claimedAt) {
        const key = new Date(g.claimedBy.claimedAt).toISOString().slice(0, 10);
        if (timelineMap[key] !== undefined) {
          timelineMap[key] += 1;
        }
      }
    });

    const claimTimeline = Object.keys(timelineMap).map((date) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      claims: timelineMap[date],
    }));

    return res.status(200).json({
      success: true,
      data: {
        isUnlocked: isAnalyticsUnlocked,
        categoryBreakdown,
        claimTimeline,
        viewsCount: tenant.viewsCount || 0,
        totalGifts: allGifts.length,
        claimedGifts: allGifts.filter((g) => g.isClaimed).length,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getActivity = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const activities = await ActivityLog.find({ tenant: tenant._id })
      .sort({ createdAt: -1 })
      .limit(20);

    return res.status(200).json({
      success: true,
      data: {
        activities,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  getAnalytics,
  getActivity,
};
