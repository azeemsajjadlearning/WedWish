const { PaymentWebhookEvent, Payment, Subscription, Plan, WeddingTenant } = require('../models');
const { verifyWebhookSignature } = require('../config/razorpay');

/**
 * Razorpay Webhook Handler
 * Idempotent processing with PaymentWebhookEvent
 */
const handleRazorpayWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body);

    // Verify signature
    const isValid = verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      console.warn('⚠️ Razorpay webhook signature verification failed');
      return res.status(400).json({ success: false, error: 'Invalid webhook signature' });
    }

    const { event, payload } = req.body;
    const eventId = req.headers['x-razorpay-event-id'] || `rzp_evt_${Date.now()}`;

    // IDEMPOTENCY CHECK
    const existingEvent = await PaymentWebhookEvent.findOne({ eventId });
    if (existingEvent && existingEvent.processed) {
      return res.status(200).json({ success: true, message: 'Event already processed' });
    }

    const webhookRecord = await PaymentWebhookEvent.create({
      provider: 'razorpay',
      eventId,
      eventType: event,
      payload: req.body,
      processed: false,
    });

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload.payment?.entity || payload.order?.entity;
      const orderId = paymentEntity?.order_id || paymentEntity?.id;

      if (orderId) {
        const payment = await Payment.findOne({ providerOrderId: orderId });
        if (payment) {
          payment.status = 'successful';
          payment.providerPaymentId = paymentEntity.id;
          await payment.save();

          // Ensure subscription is active
          if (payment.plan && payment.tenant) {
            const oneYearLater = new Date();
            oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

            await Subscription.findOneAndUpdate(
              { tenant: payment.tenant },
              {
                $set: {
                  plan: payment.plan,
                  status: 'active',
                  amount: payment.amount,
                  paymentProvider: 'razorpay',
                  currentPeriodStart: new Date(),
                  currentPeriodEnd: oneYearLater,
                },
              },
              { upsert: true }
            );
          }
        }
      }
    } else if (event === 'payment.failed') {
      const paymentEntity = payload.payment?.entity;
      const orderId = paymentEntity?.order_id;
      if (orderId) {
        await Payment.findOneAndUpdate(
          { providerOrderId: orderId },
          {
            $set: {
              status: 'failed',
              errorReason: paymentEntity.error_description || 'Payment failed',
            },
          }
        );
      }
    }

    webhookRecord.processed = true;
    webhookRecord.processedAt = new Date();
    await webhookRecord.save();

    return res.status(200).json({ success: true, received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    next(error);
  }
};

/**
 * Stripe Webhook Handler (optional international provider)
 */
const handleStripeWebhook = async (req, res, next) => {
  try {
    const event = req.body;
    const eventId = event.id || `stripe_evt_${Date.now()}`;

    // Idempotency check
    const existing = await PaymentWebhookEvent.findOne({ eventId });
    if (existing && existing.processed) {
      return res.status(200).json({ received: true });
    }

    await PaymentWebhookEvent.create({
      provider: 'stripe',
      eventId,
      eventType: event.type || 'unknown',
      payload: event,
      processed: true,
      processedAt: new Date(),
    });

    return res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  handleRazorpayWebhook,
  handleStripeWebhook,
};
