const mongoose = require('mongoose');

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Plan name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Plan slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    priceMonthly: {
      type: Number,
      required: true,
      default: 0,
    },
    priceYearly: {
      type: Number,
      required: true,
      default: 0,
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
    maxGifts: {
      type: Number,
      default: 10,
    },
    maxImages: {
      type: Number,
      default: 10,
    },
    customSlug: {
      type: Boolean,
      default: false,
    },
    analyticsEnabled: {
      type: Boolean,
      default: false,
    },
    qrDownloadEnabled: {
      type: Boolean,
      default: true,
    },
    customBranding: {
      type: Boolean,
      default: false,
    },
    csvExport: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Plan = mongoose.model('Plan', planSchema);
module.exports = Plan;
