import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AdminRoute } from './components/common/AdminRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { AdminLayout } from './components/layout/AdminLayout';

// Marketing Pages
import { LandingPage } from './pages/marketing/LandingPage';
import { PricingPage } from './pages/marketing/PricingPage';
import { TermsPage } from './pages/legal/TermsPage';
import { PrivacyPage } from './pages/legal/PrivacyPage';
import { ContactPage } from './pages/legal/ContactPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

// Onboarding Wizard
import { WeddingOnboardingPage } from './pages/onboarding/WeddingOnboardingPage';

// Couple Dashboard Pages
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { GiftManagerPage } from './pages/dashboard/GiftManagerPage';
import { GuestClaimsPage } from './pages/dashboard/GuestClaimsPage';
import { WeddingSettingsPage } from './pages/dashboard/WeddingSettingsPage';
import { QrInvitationPage } from './pages/dashboard/QrInvitationPage';
import { AnalyticsPage } from './pages/dashboard/AnalyticsPage';
import { BillingPage } from './pages/dashboard/BillingPage';
import { AccountPage } from './pages/dashboard/AccountPage';

// Public Wedding Registry Page
import { PublicRegistryPage } from './pages/public/PublicRegistryPage';

// Platform Super Admin
import { PlatformAdminPage } from './pages/admin/PlatformAdminPage';

export function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors closeButton />
      <BrowserRouter>
        <Routes>
          {/* Public Marketing Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Public Wedding Registry (Tenant-Isolated) */}
          <Route path="/w/:slug" element={<PublicRegistryPage />} />

          {/* Onboarding Wizard (Protected, doesn't require existing tenant yet) */}
          <Route element={<ProtectedRoute requireTenant={false} />}>
            <Route path="/onboarding" element={<WeddingOnboardingPage />} />
          </Route>

          {/* Couple Private Workspace (Protected, requires existing tenant) */}
          <Route element={<ProtectedRoute requireTenant={true} />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="gifts" element={<GiftManagerPage />} />
              <Route path="claims" element={<GuestClaimsPage />} />
              <Route path="settings" element={<WeddingSettingsPage />} />
              <Route path="qr-invitation" element={<QrInvitationPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="billing" element={<BillingPage />} />
              <Route path="account" element={<AccountPage />} />
            </Route>
          </Route>

          {/* Platform Super Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/platform-admin" element={<AdminLayout />}>
              <Route index element={<PlatformAdminPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
