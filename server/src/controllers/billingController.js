const { Plan, Subscription, Payment, WeddingTenant } = require('../models');
const { razorpayClient, isRazorpayConfigured, verifyRazorpaySignature } = require('../config/razorpay');
const { logActivity } = require('../services/auditService');

/**
 * Get active pricing plans
 */
const getPlans = async (req, res, next) => {
  try {
    let plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1, priceMonthly: 1 });

    if (plans.length === 0) {
      // Seed default plans if none exist
      await Plan.create([
        {
          name: 'Free',
          slug: 'free',
          description: 'Great for getting started and sharing an intimate wishlist',
          priceMonthly: 0,
          priceYearly: 0,
          maxGifts: 10,
          maxImages: 10,
          customSlug: false,
          analyticsEnabled: false,
          qrDownloadEnabled: true,
          customBranding: false,
          csvExport: false,
          sortOrder: 1,
        },
        {
          name: 'Premium',
          slug: 'premium',
          description: 'Our most popular package for joyful wedding celebrations',
          priceMonthly: 499,
          priceYearly: 499,
          maxGifts: 50,
          maxImages: 50,
          customSlug: true,
          analyticsEnabled: true,
          qrDownloadEnabled: true,
          customBranding: false,
          csvExport: true,
          sortOrder: 2,
        },
        {
          name: 'Pro',
          slug: 'pro',
          description: 'Grand royal celebrations with limitless gifts and white-labeling',
          priceMonthly: 999,
          priceYearly: 999,
          maxGifts: 10000,
          maxImages: 10000,
          customSlug: true,
          analyticsEnabled: true,
          qrDownloadEnabled: true,
          customBranding: true,
          csvExport: true,
          sortOrder: 3,
        },
      ]);
      plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1 });
    }

    return res.status(200).json({
      success: true,
      data: {
        plans,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get tenant's current subscription details
 */
const getSubscription = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const subscription = await Subscription.findOne({ tenant: tenant._id }).populate('plan');

    return res.status(200).json({
      success: true,
      data: {
        subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Initiate checkout for plan upgrade
 */
const checkout = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { planSlug } = req.body;

    if (!planSlug) {
      return res.status(400).json({
        success: false,
        error: 'Target plan slug is required.',
      });
    }

    const targetPlan = await Plan.findOne({ slug: planSlug.toLowerCase().trim(), isActive: true });
    if (!targetPlan) {
      return res.status(404).json({
        success: false,
        error: 'Selected plan was not found.',
      });
    }

    // If upgrading to Free plan
    if (targetPlan.priceMonthly === 0) {
      let sub = await Subscription.findOne({ tenant: tenant._id });
      if (!sub) {
        sub = await Subscription.create({
          tenant: tenant._id,
          plan: targetPlan._id,
          billingCycle: 'lifetime',
          amount: 0,
          status: 'active',
          paymentProvider: 'free',
        });
      } else {
        sub.plan = targetPlan._id;
        sub.amount = 0;
        sub.status = 'active';
        await sub.save();
      }

      tenant.subscription = sub._id;
      await tenant.save();

      return res.status(200).json({
        success: true,
        message: 'Free plan activated successfully.',
        data: {
          isFree: true,
          plan: targetPlan,
        },
      });
    }

    // Handle Paid Plan checkout
    const amountInPaise = Math.round(targetPlan.priceMonthly * 100);
    let orderId = `order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    if (isRazorpayConfigured && razorpayClient) {
      try {
        const order = await razorpayClient.orders.create({
          amount: amountInPaise,
          currency: targetPlan.currency || 'INR',
          receipt: `rcpt_${tenant._id.toString().slice(-8)}_${Date.now()}`,
          notes: {
            tenantId: tenant._id.toString(),
            planSlug: targetPlan.slug,
            userId: req.user._id.toString(),
          },
        });
        orderId = order.id;
      } catch (rzpErr) {
        console.warn('Razorpay API error, falling back to mock test order:', rzpErr.message);
      }
    }

    // Record pending payment
    const payment = await Payment.create({
      tenant: tenant._id,
      user: req.user._id,
      plan: targetPlan._id,
      amount: targetPlan.priceMonthly,
      currency: targetPlan.currency || 'INR',
      status: 'pending',
      provider: 'razorpay',
      providerOrderId: orderId,
    });

    return res.status(200).json({
      success: true,
      data: {
        orderId,
        amount: targetPlan.priceMonthly,
        amountInPaise,
        currency: targetPlan.currency || 'INR',
        plan: targetPlan,
        paymentId: payment._id,
        isTestMode: !isRazorpayConfigured,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify payment signature and activate subscription
 */
const verifyPayment = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planSlug } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        error: 'Order ID and Payment ID are required to verify transaction.',
      });
    }

    const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: 'Invalid payment signature. Transaction could not be verified.',
      });
    }

    const plan = await Plan.findOne({ slug: planSlug });
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Target plan not found.' });
    }

    // Update Payment record
    const payment = await Payment.findOneAndUpdate(
      { providerOrderId: razorpay_order_id },
      {
        $set: {
          status: 'successful',
          providerPaymentId: razorpay_payment_id,
          providerSignature: razorpay_signature,
        },
      },
      { new: true }
    );

    // Activate or update Subscription
    const oneYearLater = new Date();
    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

    const subscription = await Subscription.findOneAndUpdate(
      { tenant: tenant._id },
      {
        $set: {
          plan: plan._id,
          amount: plan.priceMonthly,
          currency: plan.currency || 'INR',
          status: 'active',
          paymentProvider: 'razorpay',
          providerCustomerId: req.user._id.toString(),
          providerSubscriptionId: razorpay_payment_id,
          currentPeriodStart: new Date(),
          currentPeriodEnd: oneYearLater,
          cancelAtPeriodEnd: false,
        },
      },
      { upsert: true, new: true }
    ).populate('plan');

    tenant.subscription = subscription._id;
    await tenant.save();

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: 'SUBSCRIPTION_UPGRADED',
      category: 'subscription',
      details: {
        plan: plan.name,
        amount: plan.priceMonthly,
        paymentId: razorpay_payment_id,
      },
      req,
    });

    return res.status(200).json({
      success: true,
      message: `Congratulations! Your wedding website is now upgraded to ${plan.name} plan.`,
      data: {
        subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel subscription renewal
 */
const cancelSubscription = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const subscription = await Subscription.findOne({ tenant: tenant._id }).populate('plan');

    if (!subscription) {
      return res.status(404).json({ success: false, error: 'No subscription found.' });
    }

    subscription.cancelAtPeriodEnd = true;
    await subscription.save();

    await logActivity({
      tenant: tenant._id,
      user: req.user._id,
      action: 'SUBSCRIPTION_CANCELLED_AT_PERIOD_END',
      category: 'subscription',
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Subscription renewal has been cancelled. Your benefits remain active until the end of the billing period.',
      data: {
        subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get billing and invoice history
 */
const getBillingHistory = async (req, res, next) => {
  try {
    const tenant = req.tenant;
    const payments = await Payment.find({ tenant: tenant._id })
      .populate('plan')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        payments,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlans,
  getSubscription,
  checkout,
  verifyPayment,
  cancelSubscription,
  getBillingHistory,
};
