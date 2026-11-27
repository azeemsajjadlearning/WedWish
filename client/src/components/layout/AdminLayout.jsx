import React from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  CreditCard,
  Settings,
  Gift,
  ArrowLeft,
  DollarSign,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-neutral-950 border-r border-neutral-800 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5 pb-6 border-b border-neutral-800 mb-6">
            <div className="w-8 h-8 rounded-lg bg-burgundy-800 flex items-center justify-center text-champagne-300">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-white">Platform Admin</h2>
              <p className="text-[11px] text-champagne-400 uppercase tracking-widest font-mono">Super Admin</p>
            </div>
          </div>

          <nav className="space-y-1.5 text-sm">
            <NavLink
              to="/platform-admin"
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive ? 'bg-burgundy-900 text-white font-semibold' : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                }`
              }
            >
              <Layers className="w-4 h-4" />
              Platform Overview
            </NavLink>
            <NavLink
              to="/dashboard"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Couple App
            </NavLink>
          </nav>
        </div>

        <div className="pt-6 border-t border-neutral-800 text-xs text-neutral-500">
          <p className="font-medium text-neutral-300">{user?.name}</p>
          <p className="truncate mb-3">{user?.email}</p>
          <button
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="text-red-400 hover:text-red-300 underline"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};
