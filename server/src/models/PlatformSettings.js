const mongoose = require('mongoose');

const platformSettingsSchema = new mongoose.Schema(
  {
    platformName: {
      type: String,
      default: 'Wedding Gift Registry',
    },
    logo: {
      type: String,
      default: '',
    },
    supportEmail: {
      type: String,
      default: 'support@weddingregistry.internal',
    },
    defaultCurrency: {
      type: String,
      default: 'INR',
    },
    defaultTrialDuration: {
      type: Number,
      default: 14,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    announcement: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const PlatformSettings = mongoose.model('PlatformSettings', platformSettingsSchema);
module.exports = PlatformSettings;
