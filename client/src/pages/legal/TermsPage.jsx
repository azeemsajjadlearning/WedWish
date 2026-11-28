import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

export const TermsPage = () => {
  return (
    <div className="min-h-screen bg-ivory">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mb-6">
          Terms & Conditions
        </h1>
        <div className="prose prose-neutral max-w-none text-sm leading-relaxed text-neutral-700 space-y-6">
          <p>
            Welcome to the Wedding Gift Registry platform ("we", "our", or "us"). By accessing or using our wedding gift registry platform, you agree to be bound by these Terms & Conditions.
          </p>

          <h3 className="text-lg font-serif font-bold text-burgundy-900">1. Account Registration & Tenant Workspaces</h3>
          <p>
            Each registered couple is granted an isolated wedding registry tenant workspace. You agree to provide accurate, up-to-date information during onboarding and maintain the security of your account credentials.
          </p>

          <h3 className="text-lg font-serif font-bold text-burgundy-900">2. Registry Content & Wishlists</h3>
          <p>
            Couples may add gift items, descriptions, and reference links. The platform does not directly manufacture, sell, or ship third-party physical goods listed on couple registries. Guests are responsible for purchasing the claimed item from appropriate third-party retailers if applicable.
          </p>

          <h3 className="text-lg font-serif font-bold text-burgundy-900">3. Subscriptions & Payments</h3>
          <p>
            Paid packages (Premium and Pro) are billed in Indian Rupees (INR) through licensed payment gateways such as Razorpay. Subscription fees provide enhanced feature allowances, analytics, custom branding, and export capabilities.
          </p>

          <h3 className="text-lg font-serif font-bold text-burgundy-900">4. Multi-Tenant Security & Isolation</h3>
          <p>
            The platform enforces strict database tenancy isolation. Unauthorized attempts to access other wedding accounts, bypass subscription entitlements, or tamper with guest claim concurrency are strictly prohibited.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};
