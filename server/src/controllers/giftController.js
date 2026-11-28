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

    if (!category || !category.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Category is required.',
      });
    }

    const gift = await GiftItem.create({
      tenant: tenant._id,
      title: title.trim(),
      category: category.trim(),
      description: description ? description.trim() : '',
      estimatedPrice: estimatedPrice ? Number(estimatedPrice) || 0 : 0,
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

/**
 * Auto-extract product image and title from reference links (e.g. Amazon, Flipkart, etc.)
 */
const previewLink = async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Product URL is required.',
      });
    }

    const cleanUrl = url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid product URL. Must begin with http:// or https://',
      });
    }

    try {
      let asin = null;
      // Direct ASIN pattern check from input URL
      const directAsinMatch = cleanUrl.match(/(?:\/dp\/|\/gp\/product\/|\/d\/|[?&]asin=|[?&]pd_rd_i=)([A-Z0-9]{10})/i);
      if (directAsinMatch && directAsinMatch[1]) {
        asin = directAsinMatch[1].toUpperCase();
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(cleanUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        redirect: 'follow',
      });
      clearTimeout(timeoutId);

      // Check if redirect target URL (e.g. from amzn.in or amzn.to short links) contains ASIN
      if (!asin && response.url) {
        const redirAsinMatch = response.url.match(/(?:\/dp\/|\/gp\/product\/|\/d\/|[?&]asin=|[?&]pd_rd_i=)([A-Z0-9]{10})/i);
        if (redirAsinMatch && redirAsinMatch[1]) {
          asin = redirAsinMatch[1].toUpperCase();
        }
      }

      const html = await response.text();

      let imageUrl = null;
      let title = null;

      // If Amazon ASIN is discovered, use direct high-resolution Amazon image CDN
      if (asin) {
        imageUrl = `https://images-na.ssl-images-amazon.com/images/P/${asin}.01._SCLZZZZZZZ_.jpg`;
      }

      // 1. Amazon high-res product image matches in HTML
      if (!imageUrl) {
        const amzHires = html.match(/data-old-hires=["\x27]([^"\x27]+)["\x27]/i)
          || html.match(/id=["\x27]landingImage["\x27][^>]*src=["\x27]([^"\x27]+)["\x27]/i)
          || html.match(/"large":"([^"]+)"/i)
          || html.match(/"mainUrl":"([^"]+)"/i);
        if (amzHires && amzHires[1] && amzHires[1].startsWith('http')) {
          imageUrl = amzHires[1];
        }
      }

      // 2. OpenGraph Image
      if (!imageUrl) {
        const ogMatch = html.match(/<meta[^>]*property=["\x27]og:image["\x27][^>]*content=["\x27]([^"\x27]+)["\x27]/i)
          || html.match(/<meta[^>]*content=["\x27]([^"\x27]+)["\x27][^>]*property=["\x27]og:image["\x27]/i);
        if (ogMatch && ogMatch[1] && ogMatch[1].startsWith('http')) {
          imageUrl = ogMatch[1];
        }
      }

      // 3. Twitter Image
      if (!imageUrl) {
        const twMatch = html.match(/<meta[^>]*name=["\x27]twitter:image["\x27][^>]*content=["\x27]([^"\x27]+)["\x27]/i)
          || html.match(/<meta[^>]*content=["\x27]([^"\x27]+)["\x27][^>]*name=["\x27]twitter:image["\x27]/i);
        if (twMatch && twMatch[1] && twMatch[1].startsWith('http')) {
          imageUrl = twMatch[1];
        }
      }

      // 4. Link rel image_src
      if (!imageUrl) {
        const linkMatch = html.match(/<link[^>]*rel=["\x27]image_src["\x27][^>]*href=["\x27]([^"\x27]+)["\x27]/i);
        if (linkMatch && linkMatch[1] && linkMatch[1].startsWith('http')) {
          imageUrl = linkMatch[1];
        }
      }

      // 5. Product title extraction
      const titleMatch = html.match(/<span[^>]*id=["\x27]productTitle["\x27][^>]*>([\s\S]*?)<\/span>/i)
        || html.match(/<meta[^>]*property=["\x27]og:title["\x27][^>]*content=["\x27]([^"\x27]+)["\x27]/i)
        || html.match(/<title>([\s\S]*?)<\/title>/i);
      if (titleMatch && titleMatch[1]) {
        const rawTitle = titleMatch[1].replace(/<[^>]+>/g, '').replace(/(\r\n|\n|\r)/gm, ' ').trim();
        // Discard generic robot / captcha page titles
        if (!/^(Amazon\.[a-z.]+|Bot Check|Security Check)$/i.test(rawTitle)) {
          title = rawTitle;
        }
      }

      // If title is still null, extract from URL slug (e.g. /Product-Name-Slug/dp/...)
      if (!title) {
        const targetUrl = response.url || cleanUrl;
        const slugTitleMatch = targetUrl.match(/amazon\.[a-z.]+\/([a-zA-Z0-9-%+]+)\/dp\//i);
        if (slugTitleMatch && slugTitleMatch[1]) {
          title = decodeURIComponent(slugTitleMatch[1]).replace(/[-_+]+/g, ' ').trim();
        }
      }

      return res.status(200).json({
        success: true,
        data: {
          imageUrl: imageUrl || null,
          title: title || null,
        },
      });
    } catch {
      // Graceful fallback if link cannot be reached or bot-protected
      return res.status(200).json({
        success: true,
        data: {
          imageUrl: null,
          title: null,
        },
      });
    }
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
  previewLink,
};
