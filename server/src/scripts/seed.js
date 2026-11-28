const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../config/db');
const { Plan, User, PlatformSettings } = require('../models');
const env = require('../config/env');

const seedPlans = async () => {
  // Ensure default Forever Free plan with all features unlocked exists
  let freePlan = await Plan.findOne({ slug: 'free' });
  if (!freePlan) {
    await Plan.create({
      name: 'Forever Free',
      slug: 'free',
      description: 'Complete wedding gift registry with all features unlocked.',
      priceMonthly: 0,
      priceYearly: 0,
      currency: 'INR',
      maxGifts: 10000,
      maxImages: 10000,
      customSlug: true,
      analyticsEnabled: true,
      qrDownloadEnabled: true,
      customBranding: true,
      csvExport: true,
      isActive: true,
      sortOrder: 1,
    });
    console.log('✅ Default Forever Free plan seeded successfully.');
  } else {
    // Ensure all features are unlocked on existing plan
    freePlan.maxGifts = 10000;
    freePlan.maxImages = 10000;
    freePlan.customSlug = true;
    freePlan.analyticsEnabled = true;
    freePlan.qrDownloadEnabled = true;
    freePlan.customBranding = true;
    freePlan.csvExport = true;
    await freePlan.save();
  }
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
    name: env.ADMIN_NAME || 'Platform Super Admin',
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
      platformName: 'Wedding Gift Registry',
      supportEmail: 'support@weddingregistry.internal',
      defaultCurrency: 'INR',
      defaultTrialDuration: 0,
      maintenanceMode: false,
    });
    console.log('✅ Default platform settings initialized.');
  }
};

const runSeed = async () => {
  try {
    console.log('🌱 Starting database seeding...');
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
