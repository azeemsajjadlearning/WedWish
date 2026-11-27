const mongoose = require('mongoose');

const emailVerificationTokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  token: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    expires: 86400, // 24 hours
  },
});

const EmailVerificationToken = mongoose.model('EmailVerificationToken', emailVerificationTokenSchema);
module.exports = EmailVerificationToken;
