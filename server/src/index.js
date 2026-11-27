const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const env = require('./config/env');
const { seedPlans, seedAdmin, seedSettings } = require('./scripts/seed');

let server = null;

const startServer = async () => {
  try {
    // Connect to Database
    await connectDB();

    // Auto-seed default plans and settings if needed
    try {
      await seedPlans();
      await seedSettings();
      if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
        await seedAdmin();
      }
    } catch (seedErr) {
      console.warn('Auto-seed check note:', seedErr.message);
    }

    const PORT = env.PORT || 5001;
    server = app.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`  💍 WedWish SaaS Multi-Tenant Platform Server Running `);
      console.log(`  🌐 Port: ${PORT}`);
      console.log(`  🚀 Environment: ${env.NODE_ENV}`);
      console.log(`  🔗 API: http://localhost:${PORT}/api/v1/health`);
      console.log(`======================================================\n`);
    });
  } catch (err) {
    console.error('Fatal error starting server:', err);
    process.exit(1);
  }
};

// Graceful Shutdown handlers
const shutdown = async (signal) => {
  console.log(`\n🛑 Received ${signal}. Gracefully shutting down WedWish server...`);
  if (server) {
    server.close(async () => {
      console.log('HTTP server closed.');
      await disconnectDB();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

if (require.main === module || !process.env.VERCEL) {
  startServer();
}

app.startServer = startServer;
module.exports = app;
