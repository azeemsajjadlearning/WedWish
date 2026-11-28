import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gift, Menu, X, Shield, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const { user, tenant, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-ivory/90 backdrop-blur-md border-b border-champagne-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-burgundy-800 to-burgundy-900 border border-champagne-400 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Gift className="w-5 h-5 text-champagne-300" />
          </div>
          <div>
            <span className="text-2xl font-serif font-bold text-burgundy-900 tracking-tight">
              Wedding <span className="text-champagne-600">Registry</span>
            </span>
            <span className="block text-[10px] tracking-widest text-neutral-500 uppercase font-sans -mt-1 font-semibold">
              Curated Gift Wishlist
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-700">
          <Link to="/" className="hover:text-burgundy-800 transition-colors">Home</Link>
          <a href="#how-it-works" className="hover:text-burgundy-800 transition-colors">How It Works</a>
          <a href="#examples" className="hover:text-burgundy-800 transition-colors">Registry Examples</a>
          <a href="#features" className="hover:text-burgundy-800 transition-colors">Features</a>
          <a href="#faq" className="hover:text-burgundy-800 transition-colors">FAQ</a>
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            100% Free Forever
          </span>

          {user ? (
            <div className="flex items-center gap-3">
              {user.role === 'platform_admin' && (
                <Link
                  to="/platform-admin"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-burgundy-950 text-champagne-300 border border-champagne-500 hover:bg-black transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-champagne-400" />
                  Admin
                </Link>
              )}
              <Link
                to={tenant ? "/dashboard" : "/onboarding"}
                className="px-4 py-2 text-sm font-medium rounded-xl bg-burgundy-900 text-white hover:bg-burgundy-950 transition-colors shadow-sm"
              >
                {tenant ? "Couple Dashboard" : "Setup Registry"}
              </Link>
              <button
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                className="text-xs text-neutral-500 hover:text-burgundy-800 underline"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-neutral-700 hover:text-burgundy-800 px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-burgundy-800 via-burgundy-900 to-burgundy-950 text-champagne-200 border border-champagne-400 hover:shadow-luxury hover:scale-[1.02] transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-champagne-400" />
                Create Free Registry
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-neutral-700 hover:text-burgundy-900"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-champagne-200 bg-ivory px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-neutral-700 hover:text-burgundy-800 font-medium"
          >
            Home
          </Link>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-neutral-700 hover:text-burgundy-800 font-medium"
          >
            How It Works
          </a>
          <a
            href="#examples"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-neutral-700 hover:text-burgundy-800 font-medium"
          >
            Examples
          </a>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-neutral-700 hover:text-burgundy-800 font-medium"
          >
            Features
          </a>
          <div className="pt-3 border-t border-champagne-200 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={tenant ? "/dashboard" : "/onboarding"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-burgundy-900 text-white font-medium"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-sm text-neutral-500 py-1"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-neutral-700 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-medium"
                >
                  Create Free Registry
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
