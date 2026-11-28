const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  PORT: process.env.PORT || 5001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || 'wedwish_super_secret_jwt_access_key_2026_production_grade',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'wedwish_super_secret_jwt_refresh_key_2026_production_grade',
  COOKIE_SECRET: process.env.COOKIE_SECRET || 'wedwish_cookie_signing_secret_hash_987654321',
  EMAIL_FROM: process.env.EMAIL_FROM || 'wahwahproductionhouse@gmail.com',
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD || 'kngj ylri yipl nwyn',
  ADMIN_NAME: process.env.ADMIN_NAME || 'Platform Admin',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@weddingregistry.internal',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'AdminPass@123456',
  ADMIN_PHONE: process.env.ADMIN_PHONE || '+919876543210',
};
