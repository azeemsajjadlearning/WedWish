const { GiftItem } = require('../models');

/**
 * Authenticated Endpoint: Get all guest claims for this tenant's wedding
 * Includes guest contact phone number (authorized tenant view only).
 */
const getClaims = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { search, category, page = 1, limit = 20 } = req.query;

    const query = {
      tenant: tenant._id,
      isClaimed: true,
    };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { 'claimedBy.guestName': { $regex: search, $options: 'i' } },
        { 'claimedBy.guestPhone': { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const totalClaims = await GiftItem.countDocuments(query);

    const claimedGifts = await GiftItem.find(query)
      .sort({ 'claimedBy.claimedAt': -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    const claims = claimedGifts.map((item) => ({
      giftId: item._id,
      giftTitle: item.title,
      category: item.category,
      estimatedPrice: item.estimatedPrice,
      currency: item.currency,
      imageUrl: item.imageUrl,
      guestName: item.claimedBy?.guestName || 'Anonymous Guest',
      guestPhone: item.claimedBy?.guestPhone || 'N/A',
      blessingMessage: item.claimedBy?.blessingMessage || '',
      claimedAt: item.claimedBy?.claimedAt || item.updatedAt,
    }));

    return res.status(200).json({
      success: true,
      data: {
        claims,
        pagination: {
          total: totalClaims,
          page: parseInt(page, 10),
          pages: Math.ceil(totalClaims / parseInt(limit, 10)) || 1,
          limit: parseInt(limit, 10),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Authenticated Endpoint: Export claims to CSV
 * Protected by checkCsvExportEntitlement (Premium & Pro plans).
 */
const exportClaimsCSV = async (req, res, next) => {
  try {
    const tenant = req.tenant;

    const claimedGifts = await GiftItem.find({
      tenant: tenant._id,
      isClaimed: true,
    }).sort({ 'claimedBy.claimedAt': -1 });

    const escapeCsv = (str) => {
      if (str === null || str === undefined) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const headers = [
      'Gift Title',
      'Category',
      'Estimated Price (INR)',
      'Guest Name',
      'Guest Phone Number',
      'Blessing Message',
      'Claimed Date',
    ];

    const rows = claimedGifts.map((item) => [
      escapeCsv(item.title),
      escapeCsv(item.category),
      escapeCsv(item.estimatedPrice),
      escapeCsv(item.claimedBy?.guestName || ''),
      escapeCsv(item.claimedBy?.guestPhone || ''),
      escapeCsv(item.claimedBy?.blessingMessage || ''),
      escapeCsv(item.claimedBy?.claimedAt ? new Date(item.claimedBy.claimedAt).toLocaleString('en-IN') : ''),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

    const fileName = `wedwish-claims-${tenant.slug}-${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getClaims,
  exportClaimsCSV,
};
