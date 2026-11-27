import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gift,
  Users,
  Settings,
  QrCode,
  BarChart3,
  CreditCard,
  UserCheck,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';

export const DashboardLayout = () => {
  const { user, tenant, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard, end: true },
    { name: 'Gift Registry', href: '/dashboard/gifts', icon: Gift },
    { name: 'Guest Claims', href: '/dashboard/claims', icon: Users },
    { name: 'Wedding Settings', href: '/dashboard/settings', icon: Settings },
    { name: 'QR Invitation', href: '/dashboard/qr-invitation', icon: QrCode },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Subscription & Billing', href: '/dashboard/billing', icon: CreditCard },
    { name: 'Account & Security', href: '/dashboard/account', icon: UserCheck },
  ];

  const planSlug = tenant?.subscription?.plan?.slug || 'free';
  const planName = tenant?.subscription?.plan?.name || 'Free';

  return (
    <div className="min-h-screen bg-warmBeige flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-ivory border-b border-champagne-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-burgundy-900 border border-champagne-400 flex items-center justify-center">
            <Gift className="w-4 h-4 text-champagne-300" />
          </div>
          <span className="font-serif font-bold text-lg text-burgundy-900">WedWish</span>
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-neutral-600 hover:bg-champagne-100"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-72 bg-ivory border-r border-champagne-200 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Couple Workspace Header */}
          <div className="p-6 border-b border-champagne-200 bg-champagne-50/50">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-full bg-burgundy-900 border border-champagne-400 flex items-center justify-center">
                <Gift className="w-4 h-4 text-champagne-300" />
              </div>
              <span className="text-xl font-serif font-bold text-burgundy-900">
                Wed<span className="text-champagne-600">Wish</span>
              </span>
            </Link>

            {tenant ? (
              <div className="bg-white p-3 rounded-xl border border-champagne-300 shadow-sm">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold text-burgundy-900 truncate">
                    {tenant.brideName} & {tenant.groomName}
                  </p>
                  <Badge variant={planSlug}>{planName}</Badge>
                </div>
                <p className="text-[11px] text-neutral-500 truncate mb-2">
                  /{tenant.slug}
                </p>
                {tenant.isPublished ? (
                  <Link
                    to={`/w/${tenant.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy-800 hover:text-burgundy-950 underline"
                  >
                    View Public Registry <ExternalLink className="w-3 h-3" />
                  </Link>
                ) : (
                  <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-medium">
                    Draft (Unpublished)
                  </span>
                )}
              </div>
            ) : null}
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-270px)]">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-burgundy-900 text-champagne-200 shadow-sm'
                      : 'text-neutral-700 hover:bg-champagne-100 hover:text-burgundy-900'
                  }`
                }
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer / User Profile */}
        <div className="p-4 border-t border-champagne-200 bg-champagne-50/30">
          <div className="flex items-center justify-between">
            <div className="truncate pr-2">
              <p className="text-sm font-semibold text-neutral-800 truncate">{user?.name}</p>
              <p className="text-xs text-neutral-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
              title="Sign Out"
              className="p-2 text-neutral-500 hover:text-burgundy-900 hover:bg-champagne-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};
