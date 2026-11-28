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
            <span>100% Free Wedding Gift Registry Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold text-burgundy-900 tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Your Wedding. Your Wishlist.{' '}
            <span className="italic text-champagne-600">Their Blessings.</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-neutral-600 max-w-2xl mx-auto leading-relaxed">
            Create a personalized luxury wedding gift registry, share your link or printable QR codes, prevent duplicate gifts, and receive heartfelt blessings from loved ones — completely free.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-burgundy-800 via-burgundy-900 to-burgundy-950 text-champagne-200 font-bold border border-champagne-400 hover:shadow-luxury hover:scale-105 transition-all text-base flex items-center justify-center gap-3 shadow-lg"
            >
              <Gift className="w-5 h-5 text-champagne-400" />
              <span>Create Your Free Wedding Registry</span>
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
              <span>100% Free Forever</span>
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
              How It Works for Couples & Guests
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
                Sign up free and complete our 5-step onboarding wizard. Pick a royal wedding theme, add your ceremony venue, date, and personal welcome note.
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
                Add the gifts and experiences you truly want — from home appliances to honeymoon experiences. Categorize items and set reference links.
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
                  The Taj Palace, New Delhi • Wishlist Active
                </p>
                <div className="mt-4 pt-4 border-t border-champagne-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600">/w/priya-weds-rahul</span>
                  <Link
                    to="/register"
                    className="text-xs font-bold text-burgundy-800 hover:text-burgundy-950 underline"
                  >
                    Create Free Registry →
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
                  Umaid Bhawan Palace, Jodhpur • Wishlist Active
                </p>
                <div className="mt-4 pt-4 border-t border-champagne-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-600">/w/ananya-weds-kabir</span>
                  <Link
                    to="/register"
                    className="text-xs font-bold text-burgundy-800 hover:text-burgundy-950 underline"
                  >
                    Create Free Registry →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 100% Free - All Features Included Section */}
      <section id="features" className="py-20 sm:py-28 bg-white border-b border-champagne-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-widest text-burgundy-800 font-semibold bg-champagne-200 px-3 py-1 rounded-full border border-champagne-300">
            100% Free Forever
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mt-3">
            Every Single Feature Included. No Subscriptions, Ever.
          </h2>
          <p className="text-sm text-neutral-600 mt-2 max-w-xl mx-auto">
            This wedding gift registry was created to bring pure joy to weddings. We never charge couples or guests — enjoy every capability without restrictions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 max-w-5xl mx-auto text-left">
            <div className="bg-ivory p-6 rounded-2xl border border-champagne-300 shadow-sm">
              <Gift className="w-8 h-8 text-burgundy-800 mb-3" />
              <h4 className="font-serif font-bold text-base text-burgundy-900">Unlimited Registry Gifts</h4>
              <p className="text-xs text-neutral-600 mt-1">Add as many gifts, appliances, experiences, and wishes as your heart desires.</p>
            </div>
            <div className="bg-ivory p-6 rounded-2xl border border-champagne-300 shadow-sm">
              <QrCode className="w-8 h-8 text-burgundy-800 mb-3" />
              <h4 className="font-serif font-bold text-base text-burgundy-900">Printable QR Invitations</h4>
              <p className="text-xs text-neutral-600 mt-1">Download high-res PNG QR codes and printable wedding table cards in seconds.</p>
            </div>
            <div className="bg-ivory p-6 rounded-2xl border border-champagne-300 shadow-sm">
              <ShieldCheck className="w-8 h-8 text-emerald-700 mb-3" />
              <h4 className="font-serif font-bold text-base text-burgundy-900">Private Guest Contacts</h4>
              <p className="text-xs text-neutral-600 mt-1">Guest phone numbers are strictly private and kept hidden from the public internet.</p>
            </div>
            <div className="bg-ivory p-6 rounded-2xl border border-champagne-300 shadow-sm">
              <Heart className="w-8 h-8 text-burgundy-800 mb-3" />
              <h4 className="font-serif font-bold text-base text-burgundy-900">Real-time Blessings</h4>
              <p className="text-xs text-neutral-600 mt-1">Receive heartfelt messages and blessings from your loved ones upon each claim.</p>
            </div>
            <div className="bg-ivory p-6 rounded-2xl border border-champagne-300 shadow-sm">
              <Users className="w-8 h-8 text-burgundy-800 mb-3" />
              <h4 className="font-serif font-bold text-base text-burgundy-900">Free CSV Claims Export</h4>
              <p className="text-xs text-neutral-600 mt-1">Export guest contacts and gifts in one click to write personal thank-you letters.</p>
            </div>
            <div className="bg-ivory p-6 rounded-2xl border border-champagne-300 shadow-sm">
              <Sparkles className="w-8 h-8 text-champagne-700 mb-3" />
              <h4 className="font-serif font-bold text-base text-burgundy-900">Luxury Royal Themes</h4>
              <p className="text-xs text-neutral-600 mt-1">Access Royal Burgundy, Emerald Palace, Champagne Gold, and Rose Gold aesthetics.</p>
            </div>
          </div>

          <div className="mt-12">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-burgundy-900 text-champagne-200 font-bold border border-champagne-400 hover:bg-burgundy-950 text-base shadow-lg transition-all"
            >
              <span>Get Started — It's 100% Free</span>
              <ArrowRight className="w-5 h-5" />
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
                q: 'Is this wedding registry really 100% free?',
                a: 'Yes! The registry is completely free for all couples and their guests. There are no subscriptions, no payment processing fees, and no feature paywalls.',
              },
              {
                q: 'How does the registry prevent duplicate gift purchases?',
                a: 'When a guest clicks "Claim This Gift" and confirms, the system atomically marks the item as claimed in real time. It is immediately updated so no other guest can claim it.',
              },
              {
                q: 'Are guest phone numbers visible to the public?',
                a: 'Never! Guest phone numbers are strictly private and only visible to the bride and groom inside their private dashboard to send thank-you notes.',
              },
              {
                q: 'Can I print QR codes on our physical wedding invitation cards?',
                a: 'Yes! The platform generates a high-resolution QR code that can be downloaded as a crisp PNG or printed directly as a royal table card.',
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
