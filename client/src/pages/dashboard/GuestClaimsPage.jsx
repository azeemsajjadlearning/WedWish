import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Download,
  Search,
  Phone,
  MessageSquare,
  Gift,
  Lock,
  Sparkles,
  Calendar,
} from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/common/Badge';
import { toast } from 'sonner';

export const GuestClaimsPage = () => {
  const { tenant } = useAuth();
  const [claims, setClaims] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  const canExportCsv = Boolean(tenant?.subscription?.plan?.csvExport);

  const fetchClaims = async (page = 1) => {
    try {
      setLoading(true);
      const res = await apiClient.get('/claims', {
        params: { page, limit: 20, search },
      });
      if (res.data.success) {
        setClaims(res.data.data.claims);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to fetch guest claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims(1);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchClaims(1);
  };

  const handleExportCsv = async () => {
    if (!canExportCsv) {
      toast.error('CSV Export is available on Premium and Pro plans. Please upgrade to unlock.');
      return;
    }

    setExportLoading(true);
    try {
      const response = await apiClient.get('/claims/export', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `wedwish-claims-${tenant?.slug}-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Claims exported successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to export CSV');
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
            Guest Claims & Blessings
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            View which guests have claimed gifts, their contact details, and their warm wishes.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={exportLoading}
          className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all flex items-center gap-2 shadow-sm ${
            canExportCsv
              ? 'bg-white border-champagne-400 text-burgundy-900 hover:bg-champagne-50'
              : 'bg-neutral-100 border-neutral-300 text-neutral-500 cursor-pointer'
          }`}
        >
          {canExportCsv ? (
            <>
              <Download className="w-4 h-4 text-burgundy-800" />
              <span>{exportLoading ? 'Exporting...' : 'Export CSV'}</span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 text-neutral-400" />
              <span>Export CSV (Premium)</span>
            </>
          )}
        </button>
      </div>

      {/* Upgrade Banner for CSV if on Free tier */}
      {!canExportCsv && (
        <div className="bg-gradient-to-r from-champagne-100 to-warmBeige p-4 rounded-2xl border border-champagne-300 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-burgundy-800 shrink-0" />
            <p className="text-neutral-700">
              Need a spreadsheet to write thank-you notes after your wedding? Upgrade to{' '}
              <strong className="text-burgundy-900">Premium</strong> to export all guest claims & contacts.
            </p>
          </div>
          <Link
            to="/dashboard/billing"
            className="px-3 py-1.5 rounded-lg bg-burgundy-900 text-champagne-200 font-semibold hover:bg-burgundy-950 transition-colors shrink-0 ml-3"
          >
            Upgrade Plan
          </Link>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-champagne-200 shadow-sm flex items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="w-full sm:w-96 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by guest name, phone, or gift..."
            className="w-full pl-9 pr-4 py-2 bg-champagne-50/50 border border-champagne-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-burgundy-700"
          />
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>
        <span className="text-xs text-neutral-500 hidden sm:block">
          Total Claims: <strong>{pagination.total}</strong>
        </span>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-2xl border border-champagne-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-champagne-400 border-t-burgundy-900 rounded-full animate-spin" />
          </div>
        ) : claims.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Gift className="w-12 h-12 text-champagne-400 mx-auto mb-2 opacity-60" />
            <h3 className="font-serif font-bold text-lg text-burgundy-900">No Claims Found</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              {search
                ? 'No matching claims for your search query.'
                : 'Share your public registry link or QR invitation with wedding guests to start receiving claims!'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-neutral-700">
              <thead className="bg-champagne-50/70 border-b border-champagne-200 text-xs font-semibold uppercase text-burgundy-900 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Guest Information</th>
                  <th className="px-6 py-4">Gift Claimed</th>
                  <th className="px-6 py-4">Estimated Value</th>
                  <th className="px-6 py-4">Blessing Message</th>
                  <th className="px-6 py-4">Claim Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-100">
                {claims.map((claim) => (
                  <tr key={claim.giftId} className="hover:bg-champagne-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-burgundy-950">{claim.guestName}</p>
                      <div className="flex items-center gap-1.5 text-xs text-neutral-500 mt-0.5">
                        <Phone className="w-3 h-3 text-burgundy-700" />
                        <span>{claim.guestPhone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-neutral-900">{claim.giftTitle}</p>
                      <span className="text-[11px] text-neutral-500">{claim.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 text-xs">
                        ₹{claim.estimatedPrice.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      {claim.blessingMessage ? (
                        <p className="italic text-xs text-neutral-600 line-clamp-2">
                          "{claim.blessingMessage}"
                        </p>
                      ) : (
                        <span className="text-neutral-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-neutral-400" />
                        <span>
                          {new Date(claim.claimedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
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
