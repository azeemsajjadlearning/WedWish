import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute = ({ requireTenant = true }) => {
  const { user, tenant, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-champagne-400 border-t-burgundy-800 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-serif text-burgundy-900 font-medium">Entering Wedding Workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If this route requires a created wedding tenant and the user hasn't completed onboarding yet
  if (requireTenant && !tenant && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
};
