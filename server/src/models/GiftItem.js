const mongoose = require('mongoose');

const giftItemSchema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WeddingTenant',
      required: [true, 'Tenant is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Gift title is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Kitchen & Dining',
        'Home Appliances',
        'Home Decor',
        'Travel & Experiences',
        'Electronics',
        'Other',
      ],
      default: 'Other',
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    estimatedPrice: {
      type: Number,
      default: 0,
      min: [0, 'Price cannot be negative'],
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
    productLink: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    imageUrl: {
      type: String,
      default: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
    },
    isClaimed: {
      type: Boolean,
      default: false,
      index: true,
    },
    claimedBy: {
      guestName: {
        type: String,
        trim: true,
      },
      guestPhone: {
        type: String,
        trim: true,
        // STRICT PRIVACY: This must never be returned in public endpoints!
      },
      blessingMessage: {
        type: String,
        trim: true,
        default: '',
      },
      claimedAt: {
        type: Date,
      },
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

giftItemSchema.index({ tenant: 1, isClaimed: 1 });
giftItemSchema.index({ tenant: 1, category: 1 });

const GiftItem = mongoose.model('GiftItem', giftItemSchema);
module.exports = GiftItem;
