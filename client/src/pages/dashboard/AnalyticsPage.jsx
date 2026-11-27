import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Eye,
  Gift,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import apiClient from '../../api/client';
import { toast } from 'sonner';

export const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
          Registry Analytics & Insights
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Track guest engagement, popular categories, and real-time claim conversion rates (100% Free).
        </p>
      </div>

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
