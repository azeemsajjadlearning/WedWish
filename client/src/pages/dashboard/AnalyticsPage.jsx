import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  TrendingUp,
  Eye,
  Gift,
  CheckCircle,
  Lock,
  Sparkles,
  PieChart as PieIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

export const AnalyticsPage = () => {
  const { tenant } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAnalyticsUnlocked = Boolean(tenant?.subscription?.plan?.analyticsEnabled);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await apiClient.get('/dashboard/analytics');
        if (res.data.success) {
          setAnalytics(res.data.data);
        }
      } catch (err) {
        toast.error('Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-champagne-400 border-t-burgundy-900 rounded-full animate-spin" />
      </div>
    );
  }

  const categoryBreakdown = analytics?.categoryBreakdown || [];
  const claimTimeline = analytics?.claimTimeline || [];
  const viewsCount = analytics?.viewsCount || 0;
  const totalGifts = analytics?.totalGifts || 0;
  const claimedGifts = analytics?.claimedGifts || 0;

  const COLORS = ['#6E1B2E', '#D4AF37', '#064420', '#B76E79', '#46330E', '#85243B'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
          Registry Analytics & Insights
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Track guest engagement, popular categories, and real-time claim conversion rates.
        </p>
      </div>

      {/* Lock banner if on Free plan */}
      {!isAnalyticsUnlocked && (
        <div className="bg-gradient-to-r from-burgundy-900 via-burgundy-850 to-burgundy-950 text-champagne-100 p-6 sm:p-8 rounded-3xl border border-champagne-400/50 shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-champagne-400 text-burgundy-950 flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-serif font-bold text-white">
                Detailed Analytics are Locked
              </h3>
              <p className="text-xs sm:text-sm text-champagne-200 mt-1 max-w-lg">
                Upgrade to a <strong>Premium</strong> or <strong>Pro</strong> wedding plan to unlock guest viewing trends, category popularity charts, and conversion timelines.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/billing"
            className="px-6 py-2.5 rounded-xl bg-champagne-400 text-burgundy-950 font-bold hover:bg-champagne-300 transition-colors text-sm shadow-md flex items-center gap-2 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            Upgrade Plan (₹499)
          </Link>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Views</span>
            <Eye className="w-4 h-4 text-burgundy-700" />
          </div>
          <p className="text-3xl font-serif font-bold text-burgundy-900">{viewsCount}</p>
          <p className="text-xs text-neutral-500 mt-1">Visits to your public registry</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Claims Made</span>
            <Gift className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-3xl font-serif font-bold text-emerald-900">{claimedGifts}</p>
          <p className="text-xs text-neutral-500 mt-1">Out of {totalGifts} registered gifts</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-champagne-200 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Claim Rate</span>
            <TrendingUp className="w-4 h-4 text-champagne-600" />
          </div>
          <p className="text-3xl font-serif font-bold text-burgundy-900">
            {totalGifts > 0 ? Math.round((claimedGifts / totalGifts) * 100) : 0}%
          </p>
          <p className="text-xs text-neutral-500 mt-1">Wishlist fulfillment percentage</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Breakdown Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-champagne-200 shadow-sm">
          <h3 className="font-serif font-bold text-lg text-burgundy-900 mb-4">
            Gifts by Category
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4ECD7" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="total" name="Total Gifts" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                <Bar dataKey="claimed" name="Claimed Gifts" fill="#6E1B2E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Claim Timeline Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-champagne-200 shadow-sm">
          <h3 className="font-serif font-bold text-lg text-burgundy-900 mb-4">
            Daily Claim Activity (Last 7 Days)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={claimTimeline}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4ECD7" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="claims" name="Gifts Claimed" fill="#6E1B2E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
