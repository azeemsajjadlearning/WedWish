const cloudinary = require('cloudinary').v2;
const env = require('./env');

const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME &&
  env.CLOUDINARY_CLOUD_NAME !== 'wedwish_cloud' &&
  env.CLOUDINARY_API_KEY &&
  env.CLOUDINARY_API_KEY !== '123456789012345' &&
  env.CLOUDINARY_API_SECRET &&
  env.CLOUDINARY_API_SECRET !== 'abcdefghijklmnopqrstuvwxyz12'
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
};
