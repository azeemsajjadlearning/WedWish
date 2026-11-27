const app = require('../server/src/app');
const { connectDB } = require('../server/src/config/db');
const { seedPlans, seedAdmin, seedSettings } = require('../server/src/scripts/seed');
const env = require('../server/src/config/env');

let isSeeded = false;

module.exports = async (req, res) => {
  try {
    await connectDB();

    if (!isSeeded) {
      try {
        await seedPlans();
        await seedSettings();
        if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
          await seedAdmin();
        }
        isSeeded = true;
      } catch (seedErr) {
        console.warn('Serverless auto-seed notice:', seedErr.message);
      }
    }
  } catch (error) {
    console.error('Database connection error in Vercel function:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Database connection failed. Please check MONGODB_URI in Vercel environment variables.',
    });
  }

  return app(req, res);
};
