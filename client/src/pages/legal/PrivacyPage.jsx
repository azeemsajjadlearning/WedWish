import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

export const PrivacyPage = () => {
  return (
    <div className="min-h-screen bg-ivory">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mb-6">
          Privacy Policy
        </h1>
        <div className="prose prose-neutral max-w-none text-sm leading-relaxed text-neutral-700 space-y-6">
          <p>
            At this wedding gift registry platform, your privacy and your wedding guests' personal data are sacred. This Privacy Policy details how we collect, store, and safeguard your information.
          </p>

          <h3 className="text-lg font-serif font-bold text-burgundy-900">1. Strict Guest Phone Number Confidentiality</h3>
          <p>
            When a wedding guest claims a gift, they provide their contact phone number. <strong>Guest phone numbers are strictly private.</strong> They are NEVER exposed on public registry URLs or accessible to search engines. Phone numbers are strictly visible only to the authenticated wedding couple in their private dashboard to send gratitude notes.
          </p>

          <h3 className="text-lg font-serif font-bold text-burgundy-900">2. Data We Collect</h3>
          <p>
            We collect account credentials (name, email, encrypted password hash), wedding event details (dates, venues, messages), and gift registry preferences.
          </p>

          <h3 className="text-lg font-serif font-bold text-burgundy-900">3. Database Security</h3>
          <p>
            All data is secured with industry-standard bcrypt encryption, short-lived JSON Web Tokens, HTTPS transport security, and isolated database schemas.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};
