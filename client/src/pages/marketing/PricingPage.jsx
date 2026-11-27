import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles, HelpCircle } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import apiClient from '../../api/client';

export const PricingPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await apiClient.get('/billing/plans');
        if (res.data.success) {
          setPlans(res.data.data.plans);
        }
      } catch (err) {
        console.error('Failed to load plans:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  return (
    <div className="min-h-screen bg-ivory">
      <Navbar />

      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span className="text-xs uppercase tracking-widest text-burgundy-800 font-semibold bg-champagne-200/80 px-3.5 py-1 rounded-full border border-champagne-300">
          Transparent Wedding Registry Plans
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-burgundy-900 mt-3 tracking-tight">
          Celebrate With Perfect Gifting
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 mt-2 max-w-xl mx-auto">
          Start for free or upgrade to our royal wedding packages for extended guest limits, analytics, and printable QR cards.
        </p>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-5xl mx-auto text-left">
          {plans.map((p) => {
            const isPremium = p.slug === 'premium';
            const isPro = p.slug === 'pro';

            return (
              <div
                key={p._id}
                className={`bg-white rounded-3xl p-8 border transition-all flex flex-col justify-between relative ${
                  isPremium
                    ? 'border-2 border-champagne-500 shadow-luxury ring-2 ring-champagne-300/40 md:-translate-y-2'
                    : isPro
                    ? 'border-2 border-burgundy-800 shadow-xl'
                    : 'border-champagne-200 shadow-sm'
                }`}
              >
                {isPremium && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-champagne-500 text-burgundy-950 font-bold text-[10px] uppercase tracking-widest px-4 py-1 rounded-full shadow-sm">
                    Most Popular Choice
                  </div>
                )}
                {isPro && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-burgundy-900 text-champagne-200 font-bold text-[10px] uppercase tracking-widest px-4 py-1 rounded-full shadow-sm border border-champagne-400">
                    Grand Royal
                  </div>
                )}

                <div>
                  <h3 className="font-serif font-bold text-2xl text-burgundy-900">{p.name}</h3>
                  <p className="text-xs text-neutral-500 mt-1 min-h-[32px]">{p.description}</p>

                  <div className="my-6">
                    <span className="text-4xl font-serif font-bold text-burgundy-950">
                      ₹{p.priceMonthly}
                    </span>
                    <span className="text-xs text-neutral-500 ml-1">/ one-time</span>
                  </div>

                  <ul className="space-y-3 text-xs sm:text-sm text-neutral-700 pb-8 border-b border-champagne-100">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{p.maxGifts >= 1000 ? 'Unlimited gifts allowance' : `Up to ${p.maxGifts} gifts`}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Unlimited guest claims & blessings</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Printable QR Invitation Card</span>
                    </li>
                    <li className="flex items-center gap-2">
                      {p.csvExport ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 text-neutral-300 text-center font-bold">✕</span>
                      )}
                      <span className={p.csvExport ? '' : 'text-neutral-400 line-through'}>
                        CSV claims & contact export
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {p.analyticsEnabled ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 text-neutral-300 text-center font-bold">✕</span>
                      )}
                      <span className={p.analyticsEnabled ? '' : 'text-neutral-400 line-through'}>
                        Visitor & claim conversion analytics
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {p.customSlug ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 text-neutral-300 text-center font-bold">✕</span>
                      )}
                      <span className={p.customSlug ? '' : 'text-neutral-400 line-through'}>
                        Custom URL slug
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
                  <Link
                    to="/register"
                    className={`block w-full py-3 rounded-xl text-center text-xs font-bold transition-all shadow-sm ${
                      isPremium
                        ? 'bg-burgundy-900 text-champagne-200 border border-champagne-400 hover:bg-burgundy-950'
                        : isPro
                        ? 'bg-gradient-to-r from-burgundy-800 to-burgundy-950 text-champagne-200 border border-champagne-400 hover:shadow-luxury'
                        : 'bg-white border border-champagne-300 text-burgundy-900 hover:bg-champagne-50'
                    }`}
                  >
                    Get Started with {p.name}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
};
