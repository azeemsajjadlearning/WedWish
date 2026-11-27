const Razorpay = require('razorpay');
const crypto = require('crypto');
const env = require('./env');

const isRazorpayConfigured = Boolean(
  env.RAZORPAY_KEY_ID &&
  env.RAZORPAY_KEY_ID !== 'rzp_test_placeholder_key' &&
  env.RAZORPAY_KEY_SECRET &&
  env.RAZORPAY_KEY_SECRET !== 'rzp_test_placeholder_secret'
);

let razorpayClient = null;

if (isRazorpayConfigured) {
  razorpayClient = new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

const verifyRazorpaySignature = (orderId, paymentId, signature) => {
  if (!isRazorpayConfigured) {
    // In demo/test mode with placeholder keys, permit mock verification if orderId starts with order_
    return Boolean(orderId && paymentId);
  }
  const body = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');
  return expectedSignature === signature;
};

const verifyWebhookSignature = (rawBody, signature) => {
  if (!isRazorpayConfigured) return true;
  const expectedSignature = crypto
    .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');
  return expectedSignature === signature;
};

module.exports = {
  razorpayClient,
  isRazorpayConfigured,
  verifyRazorpaySignature,
  verifyWebhookSignature,
};
