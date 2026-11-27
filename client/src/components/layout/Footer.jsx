import React from 'react';
import { Link } from 'react-router-dom';
import { Gift, Heart, ShieldCheck, Mail, MapPin, Sparkles } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-neutral-950 text-neutral-300 pt-16 pb-12 border-t-2 border-champagne-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-neutral-800">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-burgundy-900 border border-champagne-400 flex items-center justify-center">
                <Gift className="w-5 h-5 text-champagne-400" />
              </div>
              <span className="text-2xl font-serif font-bold text-champagne-300">
                Wed<span className="text-white">Wish</span>
              </span>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed">
              India's premier multi-tenant wedding gift registry platform. Thoughtful wishlists, zero duplicate gifts, and heartfelt blessings.
            </p>
            <div className="flex items-center gap-2 text-xs text-champagne-400 font-medium">
              <Sparkles className="w-4 h-4" />
              <span>Crafted for Royal Celebrations</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-champagne-400 mb-4 font-sans">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing Plans</Link></li>
              <li><a href="#examples" className="hover:text-white transition-colors">Registry Examples</a></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Create Registry</Link></li>
            </ul>
          </div>

          {/* Registry Features */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-champagne-400 mb-4 font-sans">
              Features
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><span className="text-neutral-400">Atomic Gift Claims</span></li>
              <li><span className="text-neutral-400">Printable QR Invitations</span></li>
              <li><span className="text-neutral-400">Private Guest Contacts</span></li>
              <li><span className="text-neutral-400">Real-time Blessings Feed</span></li>
              <li><span className="text-neutral-400">CSV Claim Export</span></li>
            </ul>
          </div>

          {/* Trust & Legal */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-champagne-400 mb-4 font-sans">
              Legal & Support
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              <li className="flex items-center gap-2 text-neutral-400 pt-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Strict Tenant Data Isolation</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© {new Date().getFullYear()} WedWish Inc. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-burgundy-500 fill-burgundy-500" />
            <span>for beautiful couples worldwide</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
