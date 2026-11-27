const { GiftItem, Guest, WeddingTenant } = require('../models');
const { logActivity } = require('../services/auditService');

/**
 * Public Endpoint: Get gifts for a wedding registry
 * STRICT PRIVACY RULE: Exclude claimedBy.guestPhone from projection!
 */
const getPublicGifts = async (req, res, next) => {
  try {
    const tenant = req.publicTenant;
    const { category, search, availability } = req.query;

    const query = { tenant: tenant._id };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (availability === 'available') {
      query.isClaimed = false;
    } else if (availability === 'claimed') {
      query.isClaimed = true;
    }

    // STRICT PROJECTION: Exclude guestPhone completely
    const gifts = await GiftItem.find(query)
      .select('-claimedBy.guestPhone -__v')
      .sort({ isClaimed: 1, sortOrder: 1, createdAt: -1 });

    const totalCount = await GiftItem.countDocuments({ tenant: tenant._id });
    const claimedCount = await GiftItem.countDocuments({ tenant: tenant._id, isClaimed: true });
    const availableCount = totalCount - claimedCount;

    return res.status(200).json({
      success: true,
      data: {
        gifts,
        stats: {
          total: totalCount,
          claimed: claimedCount,
          available: availableCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Public Endpoint: Claim a gift
 * Concurrency Safe: Uses atomic MongoDB findOneAndUpdate with condition isClaimed: false
 */
const claimGift = async (req, res, next) => {
  try {
    const tenant = req.publicTenant;
    const { giftId } = req.params;
    const { guestName, guestPhone, blessingMessage } = req.body;

    if (!guestName || !guestName.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Your name is required to claim this gift.',
      });
    }

    if (!guestPhone || !guestPhone.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Your contact phone number is required so the couple can thank you.',
      });
    }

    const claimedAt = new Date();

    // ATOMIC UPDATE: Only succeeds if isClaimed is currently false!
    const claimedGift = await GiftItem.findOneAndUpdate(
      {
        _id: giftId,
        tenant: tenant._id,
        isClaimed: false,
      },
      {
        $set: {
          isClaimed: true,
          claimedBy: {
            guestName: guestName.trim(),
            guestPhone: guestPhone.trim(),
            blessingMessage: blessingMessage ? blessingMessage.trim() : '',
            claimedAt,
          },
        },
      },
      { new: true }
    );

    if (!claimedGift) {
      return res.status(409).json({
        success: false,
        error: 'This gift has already been claimed by another guest, or is no longer available.',
      });
    }

    // Upsert guest record for couple's guest directory
    try {
      await Guest.findOneAndUpdate(
        { tenant: tenant._id, phone: guestPhone.trim() },
        {
          $set: { name: guestName.trim() },
          $setOnInsert: { rsvpStatus: 'attending' },
        },
        { upsert: true, new: true }
      );
    } catch (guestErr) {
      console.warn('Guest record upsert error:', guestErr.message);
    }

    await logActivity({
      tenant: tenant._id,
      action: 'GIFT_CLAIMED',
      category: 'claim',
      details: {
        giftId: claimedGift._id,
        giftTitle: claimedGift.title,
        guestName: guestName.trim(),
      },
      req,
    });

    // Strip private phone number before responding to client
    const sanitizedResponse = claimedGift.toObject();
    if (sanitizedResponse.claimedBy) {
      delete sanitizedResponse.claimedBy.guestPhone;
    }

    return res.status(200).json({
      success: true,
      message: `Thank you, ${guestName.trim()}! You have successfully claimed "${claimedGift.title}". The couple will be notified.`,
      data: {
        gift: sanitizedResponse,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Authenticated Endpoint: Couple's Private Gift CRUD
 */
const getTenantGifts = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { category, search, status } = req.query;

    const query = { tenant: tenant._id };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (status === 'claimed') {
      query.isClaimed = true;
    } else if (status === 'available') {
      query.isClaimed = false;
    }

    const gifts = await GiftItem.find(query).sort({ sortOrder: 1, createdAt: -1 });

    const totalCount = await GiftItem.countDocuments({ tenant: tenant._id });
    const claimedCount = await GiftItem.countDocuments({ tenant: tenant._id, isClaimed: true });

    return res.status(200).json({
      success: true,
      data: {
        gifts,
        stats: {
          total: totalCount,
          claimed: claimedCount,
          available: totalCount - claimedCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const createGift = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { title, category, description, estimatedPrice, currency, productLink, notes, imageUrl } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Gift title is required.',
      });
    }

    const gift = await GiftItem.create({
      tenant: tenant._id,
      title: title.trim(),
      category: category || 'Other',
      description: description ? description.trim() : '',
      estimatedPrice: Number(estimatedPrice) || 0,
      currency: currency || 'INR',
      productLink: productLink ? productLink.trim() : '',
      notes: notes ? notes.trim() : '',
      imageUrl: imageUrl || undefined,
    });

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: 'GIFT_CREATED',
      category: 'gift',
      details: { giftId: gift._id, title: gift.title },
      req,
    });

    return res.status(201).json({
      success: true,
      message: 'Gift added to registry successfully!',
      data: {
        gift,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateGift = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { id } = req.params;
    const { title, category, description, estimatedPrice, currency, productLink, notes, imageUrl } = req.body;

    // Strict tenant isolation: must match both _id and tenant!
    const gift = await GiftItem.findOne({ _id: id, tenant: tenant._id });
    if (!gift) {
      return res.status(404).json({
        success: false,
        error: 'Gift not found in your registry.',
      });
    }

    if (title !== undefined) gift.title = title.trim();
    if (category !== undefined) gift.category = category;
    if (description !== undefined) gift.description = description.trim();
    if (estimatedPrice !== undefined) gift.estimatedPrice = Number(estimatedPrice) || 0;
    if (currency !== undefined) gift.currency = currency;
    if (productLink !== undefined) gift.productLink = productLink.trim();
    if (notes !== undefined) gift.notes = notes.trim();
    if (imageUrl !== undefined) gift.imageUrl = imageUrl;

    await gift.save();

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: 'GIFT_UPDATED',
      category: 'gift',
      details: { giftId: gift._id, title: gift.title },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Gift updated successfully.',
      data: {
        gift,
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteGift = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { id } = req.params;

    const gift = await GiftItem.findOneAndDelete({ _id: id, tenant: tenant._id });
    if (!gift) {
      return res.status(404).json({
        success: false,
        error: 'Gift not found in your registry.',
      });
    }

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: 'GIFT_DELETED',
      category: 'gift',
      details: { giftId: gift._id, title: gift.title },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Gift removed from your registry.',
    });
  } catch (error) {
    next(error);
  }
};

const releaseClaim = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { id } = req.params;

    const gift = await GiftItem.findOne({ _id: id, tenant: tenant._id });
    if (!gift) {
      return res.status(404).json({
        success: false,
        error: 'Gift not found in your registry.',
      });
    }

    const previousClaimant = gift.claimedBy?.guestName || 'Guest';

    gift.isClaimed = false;
    gift.claimedBy = undefined;
    await gift.save();

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: 'GIFT_CLAIM_RELEASED',
      category: 'claim',
      details: { giftId: gift._id, title: gift.title, previousClaimant },
      req,
    });

    return res.status(200).json({
      success: true,
      message: `Claim released. "${gift.title}" is now available for other guests to claim.`,
      data: {
        gift,
      },
    });
  } catch (error) {
    next(error);
  }
};

const uploadGiftImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file uploaded.',
      });
    }

    const { isCloudinaryConfigured, cloudinary } = require('../config/cloudinary');
    let imageUrl = '';

    if (isCloudinaryConfigured) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'wedwish/gifts',
      });
      imageUrl = result.secure_url;
    } else {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    return res.status(200).json({
      success: true,
      message: 'Gift image uploaded successfully.',
      data: {
        imageUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicGifts,
  claimGift,
  getTenantGifts,
  createGift,
  updateGift,
  deleteGift,
  releaseClaim,
  uploadGiftImage,
};
