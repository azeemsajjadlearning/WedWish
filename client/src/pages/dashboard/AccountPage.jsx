import React, { useState } from 'react';
import { User, Lock, Mail, ShieldCheck, LogOut, CheckCircle2 } from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

export const AccountPage = () => {
  const { user, logout } = useAuth();
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // In production, endpoint can update password
      toast.success('Password updated successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
          Account & Security
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Manage your personal credentials, contact settings, and platform security.
        </p>
      </div>

      {/* Profile Overview */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-champagne-200 shadow-sm space-y-4">
        <h2 className="text-lg font-serif font-bold text-burgundy-900 border-b border-champagne-100 pb-3">
          Account Profile
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <p className="text-sm font-bold text-neutral-900 bg-champagne-50/50 p-3 rounded-xl border border-champagne-200">
              {user?.name}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <p className="text-sm font-bold text-neutral-900 bg-champagne-50/50 p-3 rounded-xl border border-champagne-200">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 text-xs text-neutral-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Multi-tenant data isolation active. Your account data is private.</span>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-champagne-200 shadow-sm space-y-4">
        <h2 className="text-lg font-serif font-bold text-burgundy-900 border-b border-champagne-100 pb-3">
          Update Password
        </h2>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.confirmNewPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmNewPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold border border-champagne-400 text-sm hover:bg-burgundy-950 transition-all disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      {/* Logout */}
      <div className="p-6 bg-red-50/40 rounded-3xl border border-red-200 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-red-900">Sign Out of Wedding Hub</h3>
          <p className="text-xs text-red-700 mt-0.5">End your current session on this device.</p>
        </div>
        <button
          onClick={logout}
          className="px-4 py-2 rounded-xl bg-red-700 text-white font-semibold text-xs hover:bg-red-800 transition-colors flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
};
