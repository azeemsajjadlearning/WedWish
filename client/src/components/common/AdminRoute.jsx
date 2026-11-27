import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const AdminRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-champagne-400 border-t-burgundy-800 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="font-serif text-burgundy-900">Verifying Admin Credentials...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'platform_admin') {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
