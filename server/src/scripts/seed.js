const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../config/db');
const { Plan, User, PlatformSettings } = require('../models');
const env = require('../config/env');

const seedPlans = async () => {
  const existingPlans = await Plan.find();
  if (existingPlans.length > 0) {
    console.log(`ℹ️  Plans already seeded (${existingPlans.length} plans present).`);
    return;
  }

  const plans = [
    {
      name: 'Free',
      slug: 'free',
      description: 'Ideal for intimate ceremonies and simple wishlists.',
      priceMonthly: 0,
      priceYearly: 0,
      currency: 'INR',
      maxGifts: 10,
      maxImages: 10,
      customSlug: false,
      analyticsEnabled: false,
      qrDownloadEnabled: true,
      customBranding: false,
      csvExport: false,
      isActive: true,
      sortOrder: 1,
    },
    {
      name: 'Premium',
      slug: 'premium',
      description: 'Our most cherished package for joyful wedding celebrations.',
      priceMonthly: 499,
      priceYearly: 499,
      currency: 'INR',
      maxGifts: 50,
      maxImages: 50,
      customSlug: true,
      analyticsEnabled: true,
      qrDownloadEnabled: true,
      customBranding: false,
      csvExport: true,
      isActive: true,
      sortOrder: 2,
    },
    {
      name: 'Pro',
      slug: 'pro',
      description: 'Grand royal celebrations with limitless gifts, white-labeling, and priority support.',
      priceMonthly: 999,
      priceYearly: 999,
      currency: 'INR',
      maxGifts: 10000,
      maxImages: 10000,
      customSlug: true,
      analyticsEnabled: true,
      qrDownloadEnabled: true,
      customBranding: true,
      csvExport: true,
      isActive: true,
      sortOrder: 3,
    },
  ];

  await Plan.insertMany(plans);
  console.log('✅ Default subscription plans (Free, Premium, Pro) seeded successfully.');
};

const seedAdmin = async () => {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.log('ℹ️  No ADMIN_EMAIL or ADMIN_PASSWORD specified. Skipping admin seeding.');
    return;
  }

  const existingAdmin = await User.findOne({ email: env.ADMIN_EMAIL.toLowerCase().trim() });
  if (existingAdmin) {
    console.log(`ℹ️  Platform admin already exists: ${existingAdmin.email}`);
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, salt);

  const adminUser = await User.create({
    name: env.ADMIN_NAME || 'WedWish Super Admin',
    email: env.ADMIN_EMAIL.toLowerCase().trim(),
    phone: env.ADMIN_PHONE || '',
    passwordHash,
    role: 'platform_admin',
    emailVerified: true,
    isActive: true,
  });

  console.log(`✅ Platform Super Admin created: ${adminUser.email}`);
};

const seedSettings = async () => {
  const existingSettings = await PlatformSettings.findOne();
  if (!existingSettings) {
    await PlatformSettings.create({
      platformName: 'WedWish',
      supportEmail: 'support@wedwish.com',
      defaultCurrency: 'INR',
      defaultTrialDuration: 14,
      maintenanceMode: false,
    });
    console.log('✅ Default platform settings initialized.');
  }
};

const runSeed = async () => {
  try {
    console.log('🌱 Starting WedWish safe database seeding...');
    await connectDB();
    await seedPlans();
    await seedAdmin();
    await seedSettings();
    console.log('🎉 Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
};

if (require.main === module) {
  runSeed().then(() => process.exit(0));
}

module.exports = { seedPlans, seedAdmin, seedSettings, runSeed };
