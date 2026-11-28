const { WeddingTenant, Plan, GiftItem } = require('../models');
const { logActivity } = require('../services/auditService');

// Helper to sanitize slug
const generateSlug = (bride, groom) => {
  const base = `${bride}-weds-${groom}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return base || `wedding-${Date.now().toString(36)}`;
};

/**
 * Wedding Onboarding Controller
 * Creates a new WeddingTenant workspace for the authenticated user (100% Free).
 */
const completeOnboarding = async (req, res, next) => {
  try {
    const {
      brideName,
      groomName,
      weddingDate,
      venueName,
      venueAddress,
      googleMapsUrl,
      welcomeMessage,
      coverImage,
      theme,
      customSlug,
      firstGift,
      isPublished,
    } = req.body;

    // Check if user already owns an active wedding tenant
    const existingTenant = await WeddingTenant.findOne({
      owner: req.user._id,
      status: { $ne: 'deleted' },
    });

    if (existingTenant) {
      return res.status(409).json({
        success: false,
        error: 'You already have an active wedding workspace. You can manage it from your dashboard.',
        tenant: existingTenant,
      });
    }

    // Validate weddingDate is not in the past
    if (weddingDate) {
      const selectedDate = new Date(weddingDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        return res.status(400).json({
          success: false,
          error: 'Wedding date cannot be in the past. Please select a future date.',
        });
      }
    }

    // Determine unique slug
    let chosenSlug = (customSlug || generateSlug(brideName, groomName)).toLowerCase().trim();
    chosenSlug = chosenSlug.replace(/[^a-z0-9-]/g, '-').replace(/(^-|-$)/g, '');

    // Ensure uniqueness
    const slugExists = await WeddingTenant.findOne({ slug: chosenSlug });
    if (slugExists) {
      chosenSlug = `${chosenSlug}-${Math.random().toString(36).substring(2, 6)}`;
    }

    // Create the tenant
    const newTenant = await WeddingTenant.create({
      owner: req.user._id,
      slug: chosenSlug,
      brideName: brideName.trim(),
      groomName: groomName.trim(),
      weddingDate: new Date(weddingDate),
      venueName: venueName ? venueName.trim() : '',
      venueAddress: venueAddress ? venueAddress.trim() : '',
      googleMapsUrl: googleMapsUrl ? googleMapsUrl.trim() : '',
      welcomeMessage: welcomeMessage || undefined,
      coverImage: coverImage || undefined,
      theme: theme || 'royal-burgundy',
      isPublished: Boolean(isPublished),
      status: 'active',
    });

    // If a first gift was provided during onboarding, create it (only title and category are required)
    if (firstGift && firstGift.title && firstGift.title.trim()) {
      await GiftItem.create({
        tenant: newTenant._id,
        title: firstGift.title.trim(),
        category: firstGift.category || 'Other',
        estimatedPrice: firstGift.estimatedPrice ? Number(firstGift.estimatedPrice) || 0 : 0,
        productLink: firstGift.productLink ? firstGift.productLink.trim() : '',
        imageUrl: firstGift.imageUrl || undefined,
        notes: firstGift.notes ? firstGift.notes.trim() : '',
      });
    }

    await logActivity({
      tenant: newTenant._id,
      user: req.user._id,
      action: 'WEDDING_TENANT_CREATED',
      category: 'settings',
      details: { slug: newTenant.slug, brideName, groomName },
      req,
    });

    return res.status(201).json({
      success: true,
      message: 'Wedding website created successfully!',
      data: {
        tenant: newTenant,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyWedding = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        tenant: req.tenant,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateMyWedding = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const {
      brideName,
      groomName,
      weddingDate,
      venueName,
      venueAddress,
      googleMapsUrl,
      welcomeMessage,
      coverImage,
      theme,
      primaryColor,
      secondaryColor,
      slug,
      isPublished,
    } = req.body;

    if (brideName) tenant.brideName = brideName.trim();
    if (groomName) tenant.groomName = groomName.trim();
    if (weddingDate) {
      const selectedDate = new Date(weddingDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        return res.status(400).json({
          success: false,
          error: 'Wedding date cannot be in the past. Please select a future date.',
        });
      }
      tenant.weddingDate = selectedDate;
    }
    if (venueName !== undefined) tenant.venueName = venueName.trim();
    if (venueAddress !== undefined) tenant.venueAddress = venueAddress.trim();
    if (googleMapsUrl !== undefined) tenant.googleMapsUrl = googleMapsUrl.trim();
    if (welcomeMessage !== undefined) tenant.welcomeMessage = welcomeMessage.trim();
    if (coverImage !== undefined) tenant.coverImage = coverImage;
    if (theme !== undefined) tenant.theme = theme;
    if (primaryColor !== undefined) tenant.primaryColor = primaryColor;
    if (secondaryColor !== undefined) tenant.secondaryColor = secondaryColor;
    if (isPublished !== undefined) tenant.isPublished = Boolean(isPublished);

    // Free custom slug update
    if (slug && slug.toLowerCase().trim() !== tenant.slug) {
      const formattedSlug = slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-').replace(/(^-|-$)/g, '');
      const slugExists = await WeddingTenant.findOne({ slug: formattedSlug, _id: { $ne: tenant._id } });
      if (slugExists) {
        return res.status(409).json({
          success: false,
          error: `The wedding URL slug "${formattedSlug}" is already taken. Please choose another one.`,
        });
      }
      tenant.slug = formattedSlug;
    }

    await tenant.save();

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: 'WEDDING_SETTINGS_UPDATED',
      category: 'settings',
      details: { slug: tenant.slug },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Wedding settings updated successfully.',
      data: {
        tenant,
      },
    });
  } catch (error) {
    next(error);
  }
};

const togglePublish = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    tenant.isPublished = !tenant.isPublished;
    await tenant.save();

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: tenant.isPublished ? 'WEDDING_PUBLISHED' : 'WEDDING_UNPUBLISHED',
      category: 'settings',
      details: { isPublished: tenant.isPublished },
      req,
    });

    return res.status(200).json({
      success: true,
      message: tenant.isPublished
        ? 'Congratulations! Your wedding registry is now public and live.'
        : 'Your wedding registry is now unpublished and private.',
      data: {
        isPublished: tenant.isPublished,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Public wedding registry lookup
 * Increments view count and returns public fields only.
 */
const getPublicWedding = async (req, res, next) => {
  try {
    const tenant = req.publicTenant;

    // Atomically increment views count
    await WeddingTenant.findByIdAndUpdate(tenant._id, { $inc: { viewsCount: 1 } });

    // Sanitize output for public view
    const publicData = {
      id: tenant._id,
      slug: tenant.slug,
      brideName: tenant.brideName,
      groomName: tenant.groomName,
      weddingDate: tenant.weddingDate,
      venueName: tenant.venueName,
      venueAddress: tenant.venueAddress,
      googleMapsUrl: tenant.googleMapsUrl,
      welcomeMessage: tenant.welcomeMessage,
      coverImage: tenant.coverImage,
      theme: tenant.theme,
      primaryColor: tenant.primaryColor,
      secondaryColor: tenant.secondaryColor,
      isPublished: tenant.isPublished,
      brandingRemoved: true,
    };

    return res.status(200).json({
      success: true,
      data: {
        wedding: publicData,
        isOwnerPreview: Boolean(req.isOwnerPreview),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  completeOnboarding,
  getMyWedding,
  updateMyWedding,
  togglePublish,
  getPublicWedding,
};
