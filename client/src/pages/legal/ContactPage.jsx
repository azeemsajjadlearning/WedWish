import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { toast } from 'sonner';

export const ContactPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success('Your message has been sent to our Support Concierge.');
  };

  return (
    <div className="min-h-screen bg-ivory">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900">
            Contact Support & Concierge
          </h1>
          <p className="text-sm text-neutral-600 mt-2">
            Have questions about wedding registries, subscriptions, or bespoke royal themes? We're here for you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white p-8 sm:p-10 rounded-3xl border border-champagne-300 shadow-luxury">
          <div className="space-y-6">
            <h3 className="text-xl font-serif font-bold text-burgundy-900">Get In Touch</h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Our dedicated concierge team assists couples in setting up their wedding registries and resolving any guest inquiries.
            </p>

            <div className="space-y-4 text-xs sm:text-sm text-neutral-700">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-burgundy-800" />
                <span>support@weddingregistry.internal</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-burgundy-800" />
                <span>+91 98765 43210 (Mon-Sat, 9am - 7pm IST)</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-burgundy-800" />
                <span>Connaught Place, New Delhi, India</span>
              </div>
            </div>
          </div>

          <div>
            {submitted ? (
              <div className="text-center py-10 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif font-bold text-lg text-burgundy-900">Message Received!</h4>
                <p className="text-xs text-neutral-600">
                  Our wedding concierge team will respond to {form.email} within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-xs focus:ring-2 focus:ring-burgundy-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-xs focus:ring-2 focus:ring-burgundy-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-xs focus:ring-2 focus:ring-burgundy-700"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-burgundy-900 text-champagne-200 font-bold border border-champagne-400 hover:bg-burgundy-950 text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};
