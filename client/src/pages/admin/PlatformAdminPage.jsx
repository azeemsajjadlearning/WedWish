import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  CreditCard,
  Settings,
  Gift,
  Search,
  CheckCircle,
  XCircle,
  IndianRupee,
  Activity,
  Layers,
} from 'lucide-react';
import apiClient from '../../api/client';
import { Badge } from '../../components/common/Badge';
import { toast } from 'sonner';

export const PlatformAdminPage = () => {
  const [data, setData] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tenantSearch, setTenantSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [dashRes, tenantsRes] = await Promise.all([
        apiClient.get('/platform-admin/dashboard'),
        apiClient.get('/platform-admin/tenants', {
          params: { search: tenantSearch, status: statusFilter },
        }),
      ]);

      if (dashRes.data.success) setData(dashRes.data.data);
      if (tenantsRes.data.success) setTenants(tenantsRes.data.data.tenants);
    } catch (err) {
      toast.error('Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAdminData();
  };

  const handleUpdateTenantStatus = async (id, newStatus, slug) => {
    try {
      const res = await apiClient.patch(`/platform-admin/tenants/${id}/status`, {
        status: newStatus,
      });
      if (res.data.success) {
        toast.success(res.data.message);
        fetchAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update tenant status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-champagne-400 border-t-burgundy-900 rounded-full animate-spin" />
      </div>
    );
  }

  const metrics = data?.metrics || {};

  return (
    <div className="space-y-8 max-w-7xl">
      <div>
        <h1 className="text-3xl font-serif font-bold text-white">Platform Super Admin Panel</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Monitor all registered wedding tenants, subscriptions, platform payments, and system health.
        </p>
      </div>

      {/* High Level Platform Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-neutral-800/80 p-5 rounded-2xl border border-neutral-700">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Total Couples
          </span>
          <p className="text-3xl font-serif font-bold text-white mt-1">
            {metrics.totalCouples || 0}
          </p>
          <p className="text-xs text-neutral-500 mt-1">Registered wedding workspaces</p>
        </div>

        <div className="bg-neutral-800/80 p-5 rounded-2xl border border-neutral-700">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Active Subscriptions
          </span>
          <p className="text-3xl font-serif font-bold text-champagne-300 mt-1">
            {metrics.activeSubscriptions || 0}
          </p>
          <p className="text-xs text-neutral-400 mt-1">
            Free: {metrics.freeUsers || 0} • Paid: {(metrics.premiumUsers || 0) + (metrics.proUsers || 0)}
          </p>
        </div>

        <div className="bg-neutral-800/80 p-5 rounded-2xl border border-neutral-700">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Platform Revenue
          </span>
          <p className="text-3xl font-serif font-bold text-emerald-400 mt-1">
            ₹{(metrics.totalRevenue || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-neutral-400 mt-1">
            {metrics.successfulPayments || 0} successful orders
          </p>
        </div>

        <div className="bg-neutral-800/80 p-5 rounded-2xl border border-neutral-700">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Total Users
          </span>
          <p className="text-3xl font-serif font-bold text-white mt-1">
            {metrics.totalUsers || 0}
          </p>
          <p className="text-xs text-neutral-500 mt-1">Registered account holders</p>
        </div>
      </div>

      {/* Tenants Management Section */}
      <div className="bg-neutral-800/70 rounded-3xl border border-neutral-700 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-white">All Wedding Tenants</h2>
            <p className="text-xs text-neutral-400">
              Manage couples, view subscription tiers, and suspend/reactivate workspaces.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
              <input
                type="text"
                value={tenantSearch}
                onChange={(e) => setTenantSearch(e.target.value)}
                placeholder="Search slug or couple..."
                className="w-full pl-9 pr-3 py-1.5 bg-neutral-900 border border-neutral-600 rounded-xl text-xs text-white focus:outline-none focus:border-champagne-400"
              />
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-neutral-900 border border-neutral-600 rounded-xl text-xs text-neutral-300 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="suspended">Suspended Only</option>
            </select>
          </div>
        </div>

        {tenants.length === 0 ? (
          <p className="text-xs text-neutral-500 py-6 text-center">No wedding tenants found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-900/80 text-neutral-400 uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">Couple / Slug</th>
                  <th className="px-4 py-3">Owner Account</th>
                  <th className="px-4 py-3">Subscription</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-700/60 text-neutral-300">
                {tenants.map((t) => (
                  <tr key={t._id} className="hover:bg-neutral-700/30">
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">
                        {t.brideName} & {t.groomName}
                      </p>
                      <span className="font-mono text-[11px] text-champagne-300">/w/{t.slug}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-white">{t.owner?.name || 'Unknown'}</p>
                      <p className="text-neutral-500 text-[11px]">{t.owner?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-neutral-700 text-champagne-300 font-semibold text-[11px]">
                        {t.subscription?.plan?.name || 'Free'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          t.status === 'active'
                            ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                            : 'bg-red-900/60 text-red-300 border border-red-700'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {t.status === 'active' ? (
                        <button
                          onClick={() => handleUpdateTenantStatus(t._id, 'suspended', t.slug)}
                          className="px-2.5 py-1 rounded bg-red-900/50 hover:bg-red-900 text-red-200 border border-red-700 text-[11px] transition-colors"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateTenantStatus(t._id, 'active', t.slug)}
                          className="px-2.5 py-1 rounded bg-emerald-900/50 hover:bg-emerald-900 text-emerald-200 border border-emerald-700 text-[11px] transition-colors"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
