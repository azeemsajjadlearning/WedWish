import React from 'react';
import { Link } from 'react-router-dom';
import {
  Gift,
  Heart,
  QrCode,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Users,
  Lock,
  ChevronDown,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-ivory">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-32 bg-gradient-to-b from-champagne-100/60 via-ivory to-ivory border-b border-champagne-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-champagne-200 border border-champagne-300 text-burgundy-900 text-xs uppercase tracking-widest font-semibold mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-burgundy-800" />
            <span>India's Premier Wedding Gift Registry SaaS</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold text-burgundy-900 tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Your Wedding. Your Wishlist.{' '}
            <span className="italic text-champagne-600">Their Blessings.</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-neutral-600 max-w-2xl mx-auto leading-relaxed">
            Create a personalized luxury wedding gift registry, share your link or printable QR codes, prevent duplicate gifts, and receive heartfelt blessings from loved ones.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-burgundy-800 via-burgundy-900 to-burgundy-950 text-champagne-200 font-bold border border-champagne-400 hover:shadow-luxury hover:scale-105 transition-all text-base flex items-center justify-center gap-3 shadow-lg"
            >
              <Gift className="w-5 h-5 text-champagne-400" />
              <span>Create Your Wedding Website</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <a
              href="#how-it-works"
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-white border border-champagne-300 text-burgundy-900 font-semibold hover:bg-champagne-50 transition-colors text-base shadow-sm"
            >
              Explore How It Works
            </a>
          </div>

          {/* Social Proof Badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Zero Duplicate Gifts</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Private Guest Phone Numbers</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Strict Multi-Tenant Isolation</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-white border-b border-champagne-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-burgundy-800 font-semibold">
              Simple 3-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mt-2">
              How WedWish Works for Couples & Guests
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-ivory rounded-3xl p-8 border border-champagne-300/80 shadow-sm relative group hover:shadow-card-hover transition-all">
              <div className="w-12 h-12 rounded-2xl bg-burgundy-900 text-champagne-300 font-serif font-bold text-xl flex items-center justify-center mb-6 shadow-md">
                1
              </div>
              <h3 className="font-serif font-bold text-xl text-burgundy-900 mb-2">
                Create & Personalize
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Sign up and complete our 5-step onboarding wizard. Pick a royal wedding theme, add your ceremony venue, date, and personal welcome note.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-ivory rounded-3xl p-8 border border-champagne-300/80 shadow-sm relative group hover:shadow-card-hover transition-all">
              <div className="w-12 h-12 rounded-2xl bg-champagne-500 text-burgundy-950 font-serif font-bold text-xl flex items-center justify-center mb-6 shadow-md">
                2
              </div>
              <h3 className="font-serif font-bold text-xl text-burgundy-900 mb-2">
                Curate Your Wishlist
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Add the gifts and experiences you truly want — from espresso makers to honeymoon travel funds. Categorize items and set reference links.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-ivory rounded-3xl p-8 border border-champagne-300/80 shadow-sm relative group hover:shadow-card-hover transition-all">
              <div className="w-12 h-12 rounded-2xl bg-emerald-850 text-champagne-200 font-serif font-bold text-xl flex items-center justify-center mb-6 shadow-md">
                3
              </div>
              <h3 className="font-serif font-bold text-xl text-burgundy-900 mb-2">
                Share QR & Receive Blessings
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Share your personalized link or print high-res QR invitations. Guests claim gifts atomically and send warm blessings directly to your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Beautiful Wedding Website Examples Section */}
      <section id="examples" className="py-20 sm:py-28 bg-warmBeige border-b border-champagne-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-burgundy-800 font-semibold">
              Live Registry Showcase
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mt-2">
              Designed for India's Grand Celebrations
            </h2>
            <p className="text-sm text-neutral-600 mt-2">
              Every couple receives an isolated, elegant public website tailored with royal typography and custom aesthetics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Example 1 */}
            <div className="bg-white rounded-3xl overflow-hidden border-2 border-champagne-400 shadow-luxury hover:scale-[1.01] transition-all">
              <div className="h-48 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80')` }} />
              <div className="p-6">
                <span className="text-xs font-semibold text-champagne-700 uppercase tracking-widest">
                  Royal Burgundy Theme
                </span>
                <h3 className="font-serif font-bold text-2xl text-burgundy-900 mt-1">
                  Priya & Rahul's Celebration
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  The Taj Palace, New Delhi • 18 Gifts Registered
                </p>
                <div className="mt-4 pt-4 border-t border-champagne-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600">wedwish.com/w/priya-weds-rahul</span>
                  <Link
                    to="/register"
                    className="text-xs font-bold text-burgundy-800 hover:text-burgundy-950 underline"
                  >
                    Create Similar →
                  </Link>
                </div>
              </div>
            </div>

            {/* Example 2 */}
            <div className="bg-white rounded-3xl overflow-hidden border-2 border-champagne-400 shadow-luxury hover:scale-[1.01] transition-all">
              <div className="h-48 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80')` }} />
              <div className="p-6">
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-widest">
                  Emerald Palace Theme
                </span>
                <h3 className="font-serif font-bold text-2xl text-burgundy-900 mt-1">
                  Ananya & Kabir's Destination Wedding
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Umaid Bhawan Palace, Jodhpur • 32 Gifts Registered
                </p>
                <div className="mt-4 pt-4 border-t border-champagne-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600">wedwish.com/w/ananya-weds-kabir</span>
                  <Link
                    to="/register"
                    className="text-xs font-bold text-burgundy-800 hover:text-burgundy-950 underline"
                  >
                    Create Similar →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section className="py-20 sm:py-28 bg-white border-b border-champagne-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-widest text-burgundy-800 font-semibold">
            Simple, Transparent Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mt-2">
            Pick the Perfect Package for Your Big Day
          </h2>
          <p className="text-sm text-neutral-600 mt-2 max-w-lg mx-auto">
            Get started for free or upgrade to our popular Premium package for unlimited blessings and exports.
          </p>

          <div className="mt-12 max-w-md mx-auto bg-ivory rounded-3xl p-8 border-2 border-champagne-400 shadow-luxury">
            <span className="bg-champagne-500 text-burgundy-950 text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full">
              Most Popular
            </span>
            <h3 className="font-serif font-bold text-2xl text-burgundy-900 mt-3">Premium Wedding</h3>
            <p className="text-xs text-neutral-600 mt-1">Everything you need for an unforgettable celebration</p>

            <div className="my-6">
              <span className="text-4xl font-serif font-bold text-burgundy-900">₹499</span>
              <span className="text-xs text-neutral-500 ml-1">/ one-time payment</span>
            </div>

            <ul className="text-left text-xs space-y-2.5 text-neutral-700 py-4 border-y border-champagne-200">
              <li className="flex items-center gap-2">✓ Up to 50 curated gifts</li>
              <li className="flex items-center gap-2">✓ Unlimited guest claims & blessings</li>
              <li className="flex items-center gap-2">✓ Printable high-res QR Invitation Card</li>
              <li className="flex items-center gap-2">✓ CSV claim export for thank-you notes</li>
              <li className="flex items-center gap-2">✓ Visitor & claim analytics</li>
              <li className="flex items-center gap-2">✓ Custom website URL slug</li>
            </ul>

            <Link
              to="/register"
              className="mt-6 block w-full py-3 rounded-xl bg-burgundy-900 text-champagne-200 font-bold border border-champagne-400 hover:bg-burgundy-950 text-sm shadow-md"
            >
              Get Started with WedWish
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 sm:py-28 bg-warmBeige">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-widest text-burgundy-800 font-semibold">
              Got Questions?
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mt-2">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'How does WedWish prevent duplicate gift purchases?',
                a: 'When a guest clicks "Claim This Gift" and confirms, MongoDB atomically marks the item as claimed in real time. It is immediately updated so no other guest can claim it.',
              },
              {
                q: 'Are guest phone numbers visible to the public?',
                a: 'Never! Guest phone numbers are strictly private and only visible to the bride and groom inside their private dashboard to send thank-you notes.',
              },
              {
                q: 'Can I print QR codes on our physical wedding invitation cards?',
                a: 'Yes! WedWish generates a high-resolution QR code that can be downloaded as a crisp PNG or printed directly as a royal table card.',
              },
              {
                q: 'Do guests need to download an app or create an account to claim gifts?',
                a: 'No app or account required! Guests simply scan your QR code or open your wedding link in any mobile browser to view the registry and claim a gift in seconds.',
              },
            ].map((faq, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 border border-champagne-300 shadow-sm">
                <h3 className="font-serif font-bold text-base text-burgundy-900">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
