import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Gift,
  CheckCircle,
  Clock,
  IndianRupee,
  Eye,
  Heart,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Share2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/common/Badge';

export const DashboardPage = () => {
  const { tenant } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await apiClient.get('/dashboard/overview');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load overview:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-champagne-400 border-t-burgundy-900 rounded-full animate-spin" />
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const subscription = data?.subscription || {};
  const recentClaims = data?.recentClaims || [];
  const blessings = data?.blessings || [];

  const pieData = [
    { name: 'Claimed', value: metrics.claimedGifts || 0, color: '#6E1B2E' },
    { name: 'Available', value: metrics.availableGifts || 0, color: '#D4AF37' },
  ];

  const publicRegistryUrl = `${window.location.origin}/w/${tenant?.slug}`;

  return (
    <div className="space-y-8">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-burgundy-900 via-burgundy-800 to-burgundy-950 rounded-3xl p-6 sm:p-8 text-white border border-champagne-400/40 shadow-luxury relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase tracking-widest text-champagne-300 font-semibold bg-white/10 px-3 py-1 rounded-full border border-champagne-400/30">
                Wedding Workspace
              </span>
              <Badge variant={subscription.planSlug}>{subscription.planName} Tier</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-champagne-100">
              {tenant?.brideName} & {tenant?.groomName}'s Celebration
            </h1>
            <p className="text-sm text-champagne-200/80 mt-1 max-w-xl">
              {tenant?.weddingDate
                ? `Wedding Date: ${new Date(tenant.weddingDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}`
                : 'Wedding date not set'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard/gifts"
              className="px-4 py-2.5 rounded-xl bg-champagne-400 text-burgundy-950 font-bold hover:bg-champagne-300 transition-colors text-sm shadow-md flex items-center gap-2"
            >
              <Gift className="w-4 h-4" />
              Manage Gifts
            </Link>
            <Link
              to={`/w/${tenant?.slug}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium border border-champagne-400/50 transition-colors text-sm flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              View Public Page
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Gifts */}
        <div className="bg-white rounded-2xl p-5 border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Gifts</span>
            <div className="w-8 h-8 rounded-lg bg-champagne-100 flex items-center justify-center text-burgundy-900">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
            {metrics.totalGifts || 0}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Limit: {subscription.maxGifts || 10} gifts
          </p>
        </div>

        {/* Claimed Gifts */}
        <div className="bg-white rounded-2xl p-5 border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Claimed Gifts</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-emerald-900">
            {metrics.claimedGifts || 0}
          </p>
          <p className="text-xs text-emerald-700 mt-1">
            {metrics.claimRate || 0}% claim completion
          </p>
        </div>

        {/* Registry Value */}
        <div className="bg-white rounded-2xl p-5 border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Registry Value</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-800">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
            ₹{(metrics.totalRegistryValue || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            ₹{(metrics.claimedRegistryValue || 0).toLocaleString('en-IN')} claimed
          </p>
        </div>

        {/* Registry Views */}
        <div className="bg-white rounded-2xl p-5 border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Views</span>
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-800">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
            {metrics.viewsCount || 0}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Unique guest visits
          </p>
        </div>
      </div>

      {/* Main Grid: Recent Claims & Blessings Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Claims (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-champagne-100">
            <div>
              <h2 className="text-xl font-serif font-bold text-burgundy-900">Recent Gift Claims</h2>
              <p className="text-xs text-neutral-500">Latest gifts claimed by your loved ones</p>
            </div>
            <Link
              to="/dashboard/claims"
              className="text-xs font-semibold text-burgundy-800 hover:text-burgundy-950 flex items-center gap-1"
            >
              View All Claims <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentClaims.length === 0 ? (
            <div className="text-center py-12 text-neutral-500">
              <Gift className="w-10 h-10 text-champagne-400 mx-auto mb-2 opacity-60" />
              <p className="text-sm font-medium">No gifts claimed yet</p>
              <p className="text-xs text-neutral-400 mt-1">
                Share your public registry link or QR code with guests!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-champagne-100">
              {recentClaims.map((claim) => (
                <div key={claim.giftId} className="py-3.5 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-burgundy-950">{claim.title}</h4>
                    <p className="text-xs text-neutral-600 mt-0.5">
                      Claimed by <span className="font-medium text-burgundy-800">{claim.guestName}</span>{' '}
                      • {claim.guestPhone}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ₹{claim.estimatedPrice.toLocaleString('en-IN')}
                    </span>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      {new Date(claim.claimedAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Blessings Feed (1 col) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-champagne-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-champagne-100">
              <Heart className="w-5 h-5 text-burgundy-700 fill-burgundy-700" />
              <h2 className="text-xl font-serif font-bold text-burgundy-900">Guest Blessings</h2>
            </div>

            {blessings.length === 0 ? (
              <div className="text-center py-10 text-neutral-500">
                <Sparkles className="w-8 h-8 text-champagne-400 mx-auto mb-2" />
                <p className="text-sm">No blessings received yet.</p>
                <p className="text-xs text-neutral-400 mt-1">
                  When guests claim gifts, their warm wishes appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {blessings.map((b, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-champagne-50/60 border border-champagne-200 text-xs"
                  >
                    <p className="font-serif italic text-burgundy-950 leading-relaxed">
                      "{b.message}"
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-champagne-200/60 text-neutral-500">
                      <span className="font-semibold text-burgundy-900">— {b.guestName}</span>
                      <span className="text-[10px]">for {b.giftTitle}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-champagne-100 text-center">
            <Link
              to="/dashboard/qr-invitation"
              className="text-xs font-semibold text-burgundy-800 hover:text-burgundy-950 underline"
            >
              Generate Printable QR Card →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
