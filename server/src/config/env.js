const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || 'wedwish_super_secret_jwt_access_key_2026_production_grade',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'wedwish_super_secret_jwt_refresh_key_2026_production_grade',
  COOKIE_SECRET: process.env.COOKIE_SECRET || 'wedwish_cookie_signing_secret_hash_987654321',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  EMAIL_FROM: process.env.EMAIL_FROM || '"WedWish" <notifications@wedwish.com>',
  EMAIL_HOST: process.env.EMAIL_HOST || 'smtp.ethereal.email',
  EMAIL_PORT: parseInt(process.env.EMAIL_PORT, 10) || 587,
  EMAIL_USER: process.env.EMAIL_USER || '',
  EMAIL_PASS: process.env.EMAIL_PASS || '',
  EMAIL_API_KEY: process.env.EMAIL_API_KEY || '',
  ADMIN_NAME: process.env.ADMIN_NAME || 'WedWish Platform Admin',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@wedwish.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'AdminPass@123456',
  ADMIN_PHONE: process.env.ADMIN_PHONE || '+919876543210',
};
