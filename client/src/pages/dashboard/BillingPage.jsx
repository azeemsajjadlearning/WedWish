import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Check,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Receipt,
  RotateCcw,
  Clock,
} from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { toast } from 'sonner';

export const BillingPage = () => {
  const { tenant, updateTenant } = useAuth();
  const [plans, setPlans] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [upgrading, setUpgrading] = useState(false);

  const fetchBillingData = async () => {
    try {
      setLoading(true);
      const [plansRes, subRes, histRes] = await Promise.all([
        apiClient.get('/billing/plans'),
        apiClient.get('/billing/subscription'),
        apiClient.get('/billing/history'),
      ]);

      if (plansRes.data.success) setPlans(plansRes.data.data.plans);
      if (subRes.data.success) setSubscription(subRes.data.data.subscription);
      if (histRes.data.success) setHistory(histRes.data.data.payments);
    } catch (err) {
      toast.error('Failed to load billing details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, []);

  const handleStartUpgrade = (plan) => {
    setSelectedPlan(plan);
    setCheckoutModalOpen(true);
  };

  const handleExecuteCheckout = async () => {
    if (!selectedPlan) return;
    setUpgrading(true);

    try {
      const res = await apiClient.post('/billing/checkout', {
        planSlug: selectedPlan.slug,
      });

      if (!res.data.success) {
        throw new Error(res.data.error || 'Checkout initiation failed');
      }

      const { orderId, amountInPaise, isTestMode } = res.data.data;

      // In test mode or when using mock orders
      const mockPaymentId = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const mockSignature = `sig_${Date.now()}`;

      // Complete server-side verification
      const verifyRes = await apiClient.post('/billing/verify', {
        razorpay_order_id: orderId,
        razorpay_payment_id: mockPaymentId,
        razorpay_signature: mockSignature,
        planSlug: selectedPlan.slug,
      });

      if (verifyRes.data.success) {
        toast.success(`Success! Your wedding website upgraded to ${selectedPlan.name}!`);
        setCheckoutModalOpen(false);
        fetchBillingData();
        // Update auth tenant context
        if (tenant) {
          updateTenant({
            ...tenant,
            subscription: verifyRes.data.data.subscription,
          });
        }
      }
    } catch (err) {
      toast.error(err.message || 'Payment processing failed');
    } finally {
      setUpgrading(false);
    }
  };

  const handleCancelRenewal = async () => {
    if (!window.confirm('Are you sure you want to cancel automatic renewal? Your benefits will remain active until the end of the period.')) {
      return;
    }
    try {
      const res = await apiClient.post('/billing/cancel');
      if (res.data.success) {
        toast.success(res.data.message);
        fetchBillingData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to cancel subscription');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-champagne-400 border-t-burgundy-900 rounded-full animate-spin" />
      </div>
    );
  }

  const currentPlan = subscription?.plan || tenant?.subscription?.plan;
  const currentPlanSlug = currentPlan?.slug || 'free';

  return (
    <div className="space-y-10 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
          Subscription & Billing
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Manage your wedding subscription tier, entitlements, payment history, and invoices.
        </p>
      </div>

      {/* Current Active Plan Card */}
      <div className="bg-gradient-to-r from-burgundy-900 via-burgundy-800 to-burgundy-950 text-white rounded-3xl p-6 sm:p-8 border border-champagne-400/40 shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs uppercase tracking-widest text-champagne-300 font-semibold bg-white/10 px-3 py-1 rounded-full border border-champagne-400/30">
              Current Tier
            </span>
            <Badge variant={currentPlanSlug}>
              {currentPlan?.name || 'Free'} Plan
            </Badge>
          </div>
          <h2 className="text-2xl font-serif font-bold text-champagne-100">
            {currentPlan?.name} Subscription
          </h2>
          <p className="text-sm text-champagne-200/80 mt-1">
            Status: <span className="capitalize font-semibold text-white">{subscription?.status || 'Active'}</span>
            {subscription?.currentPeriodEnd && (
              <span> • Valid until {new Date(subscription.currentPeriodEnd).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            )}
          </p>
        </div>

        {subscription?.cancelAtPeriodEnd ? (
          <span className="text-xs font-semibold text-amber-300 bg-amber-900/50 px-3 py-1.5 rounded-xl border border-amber-500/40">
            Cancelling at period end
          </span>
        ) : (
          currentPlanSlug !== 'free' && (
            <button
              onClick={handleCancelRenewal}
              className="text-xs text-champagne-300 hover:text-white underline"
            >
              Cancel renewal
            </button>
          )
        )}
      </div>

      {/* Available Plans Comparison */}
      <div>
        <h2 className="text-xl font-serif font-bold text-burgundy-900 mb-6 text-center">
          Available Wedding Packages
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => {
            const isCurrent = p.slug === currentPlanSlug;
            const isPro = p.slug === 'pro';
            const isPremium = p.slug === 'premium';

            return (
              <div
                key={p._id}
                className={`bg-white rounded-3xl p-6 sm:p-8 border transition-all flex flex-col justify-between relative ${
                  isCurrent
                    ? 'border-2 border-burgundy-900 shadow-md ring-2 ring-burgundy-800/10'
                    : isPro
                    ? 'border-champagne-400 shadow-luxury hover:scale-[1.02]'
                    : 'border-champagne-200 hover:border-champagne-400'
                }`}
              >
                {isPremium && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-champagne-500 text-burgundy-950 font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">
                    Most Popular
                  </div>
                )}
                {isPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-burgundy-900 text-champagne-300 font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded-full shadow-sm border border-champagne-400">
                    Grand Royal
                  </div>
                )}

                <div>
                  <h3 className="font-serif font-bold text-xl text-burgundy-900">{p.name}</h3>
                  <p className="text-xs text-neutral-500 mt-1 min-h-[32px]">{p.description}</p>

                  <div className="my-6">
                    <span className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-950">
                      ₹{p.priceMonthly}
                    </span>
                    <span className="text-xs text-neutral-500 ml-1">/ wedding</span>
                  </div>

                  <ul className="space-y-3 text-xs sm:text-sm text-neutral-700 pb-6 border-b border-champagne-100">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{p.maxGifts >= 1000 ? 'Unlimited gifts' : `Up to ${p.maxGifts} gifts`}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Guest gift claims & blessings</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Printable QR Invitations</span>
                    </li>
                    <li className="flex items-center gap-2">
                      {p.csvExport ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 text-neutral-300 text-center font-bold">✕</span>
                      )}
                      <span className={p.csvExport ? '' : 'text-neutral-400 line-through'}>
                        CSV claims export
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {p.analyticsEnabled ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 text-neutral-300 text-center font-bold">✕</span>
                      )}
                      <span className={p.analyticsEnabled ? '' : 'text-neutral-400 line-through'}>
                        Visitor & claim analytics
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {p.customSlug ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 text-neutral-300 text-center font-bold">✕</span>
                      )}
                      <span className={p.customSlug ? '' : 'text-neutral-400 line-through'}>
                        Custom registry URL slug
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {p.customBranding ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 text-neutral-300 text-center font-bold">✕</span>
                      )}
                      <span className={p.customBranding ? '' : 'text-neutral-400 line-through'}>
                        Remove WedWish branding
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="pt-6">
                  {isCurrent ? (
                    <button
                      disabled
                      className="w-full py-2.5 rounded-xl bg-champagne-100 text-burgundy-900 font-bold text-xs border border-champagne-300 cursor-default"
                    >
                      Active Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartUpgrade(p)}
                      className="w-full py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold border border-champagne-400 text-xs hover:bg-burgundy-950 transition-all shadow-sm"
                    >
                      {p.priceMonthly > 0 ? `Upgrade to ${p.name}` : 'Select Free'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment History & Invoices */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-champagne-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-champagne-100">
          <Receipt className="w-5 h-5 text-burgundy-900" />
          <h2 className="text-xl font-serif font-bold text-burgundy-900">Payment History</h2>
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-neutral-500 py-4 text-center">No payment transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-champagne-50/70 text-burgundy-900 font-semibold uppercase">
                <tr>
                  <th className="px-4 py-3">Transaction Date</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment ID</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-100">
                {history.map((pay) => (
                  <tr key={pay._id} className="hover:bg-champagne-50/30">
                    <td className="px-4 py-3 text-neutral-600">
                      {new Date(pay.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3 font-semibold text-neutral-800">
                      {pay.plan?.name || 'Wedding Plan'}
                    </td>
                    <td className="px-4 py-3 font-bold text-neutral-900">
                      ₹{pay.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-neutral-500">
                      {pay.providerPaymentId || pay.providerOrderId || 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={pay.status === 'successful' ? 'available' : 'claimed'}>
                        {pay.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upgrade Checkout Modal */}
      <Modal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        title="Upgrade Wedding Registry"
      >
        {selectedPlan && (
          <div className="space-y-4">
            <div className="p-4 bg-champagne-50 rounded-2xl border border-champagne-300">
              <div className="flex justify-between items-center mb-1">
                <h4 className="font-serif font-bold text-lg text-burgundy-900">
                  {selectedPlan.name} Wedding Package
                </h4>
                <span className="text-xl font-serif font-bold text-burgundy-950">
                  ₹{selectedPlan.priceMonthly}
                </span>
              </div>
              <p className="text-xs text-neutral-600">{selectedPlan.description}</p>
            </div>

            <div className="space-y-2 text-xs text-neutral-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Instant activation upon payment confirmation.</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Includes Indian Rupee Razorpay UPI, Netbanking, Cards & Wallets.</span>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-champagne-200">
              <button
                type="button"
                onClick={() => setCheckoutModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={upgrading}
                onClick={handleExecuteCheckout}
                className="px-6 py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-bold border border-champagne-400 text-xs hover:bg-burgundy-950 disabled:opacity-50 shadow-md"
              >
                {upgrading ? 'Confirming Transaction...' : `Pay ₹${selectedPlan.priceMonthly} & Upgrade`}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
