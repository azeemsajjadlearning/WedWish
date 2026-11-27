const { WeddingTenant, Subscription, Plan, GiftItem } = require('../models');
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
 * Creates a new WeddingTenant workspace for the authenticated user and assigns the initial Free subscription plan.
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

    // Determine unique slug
    let chosenSlug = (customSlug || generateSlug(brideName, groomName)).toLowerCase().trim();
    chosenSlug = chosenSlug.replace(/[^a-z0-9-]/g, '-').replace(/(^-|-$)/g, '');

    // Ensure uniqueness
    const slugExists = await WeddingTenant.findOne({ slug: chosenSlug });
    if (slugExists) {
      chosenSlug = `${chosenSlug}-${Math.random().toString(36).substring(2, 6)}`;
    }

    // Ensure default Free plan exists
    let freePlan = await Plan.findOne({ slug: 'free' });
    if (!freePlan) {
      freePlan = await Plan.create({
        name: 'Free',
        slug: 'free',
        description: 'Perfect for intimate weddings and starters',
        priceMonthly: 0,
        priceYearly: 0,
        maxGifts: 10,
        maxImages: 10,
        customSlug: false,
        analyticsEnabled: false,
        qrDownloadEnabled: true,
        customBranding: false,
        csvExport: false,
        isActive: true,
        sortOrder: 1,
      });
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

    // Create subscription record
    const subscription = await Subscription.create({
      tenant: newTenant._id,
      plan: freePlan._id,
      billingCycle: 'lifetime',
      amount: 0,
      currency: 'INR',
      status: 'active',
      paymentProvider: 'free',
    });

    newTenant.subscription = subscription._id;
    await newTenant.save();

    // If a first gift was provided during onboarding, create it
    if (firstGift && firstGift.title) {
      await GiftItem.create({
        tenant: newTenant._id,
        title: firstGift.title.trim(),
        category: firstGift.category || 'Kitchen & Dining',
        estimatedPrice: Number(firstGift.estimatedPrice) || 0,
        productLink: firstGift.productLink || '',
        imageUrl: firstGift.imageUrl || undefined,
        notes: firstGift.notes || '',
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

    const populatedTenant = await WeddingTenant.findById(newTenant._id).populate({
      path: 'subscription',
      populate: { path: 'plan' },
    });

    return res.status(201).json({
      success: true,
      message: 'Wedding website created successfully!',
      data: {
        tenant: populatedTenant,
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
    if (weddingDate) tenant.weddingDate = new Date(weddingDate);
    if (venueName !== undefined) tenant.venueName = venueName.trim();
    if (venueAddress !== undefined) tenant.venueAddress = venueAddress.trim();
    if (googleMapsUrl !== undefined) tenant.googleMapsUrl = googleMapsUrl.trim();
    if (welcomeMessage !== undefined) tenant.welcomeMessage = welcomeMessage.trim();
    if (coverImage !== undefined) tenant.coverImage = coverImage;
    if (theme !== undefined) tenant.theme = theme;
    if (primaryColor !== undefined) tenant.primaryColor = primaryColor;
    if (secondaryColor !== undefined) tenant.secondaryColor = secondaryColor;
    if (isPublished !== undefined) tenant.isPublished = Boolean(isPublished);

    // Slug update with plan entitlement check
    if (slug && slug.toLowerCase().trim() !== tenant.slug) {
      const plan = tenant.subscription?.plan;
      if (!plan || !plan.customSlug) {
        return res.status(403).json({
          success: false,
          error: 'Custom wedding URLs are a Premium/Pro feature. Please upgrade your plan to customize your slug.',
        });
      }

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

    const updated = await WeddingTenant.findById(tenant._id).populate({
      path: 'subscription',
      populate: { path: 'plan' },
    });

    return res.status(200).json({
      success: true,
      message: 'Wedding settings updated successfully.',
      data: {
        tenant: updated,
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

const uploadCover = async (req, res, next) => {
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
        folder: 'wedwish/covers',
      });
      imageUrl = result.secure_url;
    } else {
      // Local URL fallback
      imageUrl = `/uploads/${req.file.filename}`;
    }

    return res.status(200).json({
      success: true,
      message: 'Cover image uploaded successfully.',
      data: {
        imageUrl,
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
      brandingRemoved: Boolean(tenant.subscription?.plan?.customBranding),
    };

    return res.status(200).json({
      success: true,
      data: {
        wedding: publicData,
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
  uploadCover,
  getPublicWedding,
};
