const mongoose = require('mongoose');

const weddingTenantSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
      index: true,
    },
    slug: {
      type: String,
      required: [true, 'Wedding slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase alphanumeric characters and dashes'],
    },
    brideName: {
      type: String,
      required: [true, 'Bride name is required'],
      trim: true,
    },
    groomName: {
      type: String,
      required: [true, 'Groom name is required'],
      trim: true,
    },
    weddingDate: {
      type: Date,
      required: [true, 'Wedding date is required'],
    },
    venueName: {
      type: String,
      trim: true,
      default: '',
    },
    venueAddress: {
      type: String,
      trim: true,
      default: '',
    },
    googleMapsUrl: {
      type: String,
      trim: true,
      default: '',
    },
    welcomeMessage: {
      type: String,
      default: 'We are thrilled to celebrate our special day with you! Your presence and love are our greatest gifts. Should you wish to honor us with a gift, please explore our registry wishlist below.',
    },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80',
    },
    logo: {
      type: String,
      default: '',
    },
    primaryColor: {
      type: String,
      default: '#D4AF37', // Champagne Gold
    },
    secondaryColor: {
      type: String,
      default: '#6E1B2E', // Royal Burgundy
    },
    theme: {
      type: String,
      enum: ['royal-burgundy', 'emerald-palace', 'champagne-elegance', 'rose-gold'],
      default: 'royal-burgundy',
    },
    adminPasscodeHash: {
      type: String,
      default: null,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'deleted'],
      default: 'active',
      index: true,
    },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

weddingTenantSchema.index({ owner: 1, status: 1 });

const WeddingTenant = mongoose.model('WeddingTenant', weddingTenantSchema);
module.exports = WeddingTenant;
