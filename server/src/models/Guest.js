const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WeddingTenant',
      required: [true, 'Tenant reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Guest name is required'],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    rsvpStatus: {
      type: String,
      enum: ['attending', 'declined', 'tentative', 'none'],
      default: 'none',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

guestSchema.index({ tenant: 1, phone: 1 });

const Guest = mongoose.model('Guest', guestSchema);
module.exports = Guest;
