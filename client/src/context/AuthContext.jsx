import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('wedwish_access_token');
      if (!token) {
        setLoading(false);
        return;
      }
      const res = await apiClient.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.data.user);
        setTenant(res.data.data.tenant);
      }
    } catch (err) {
      localStorage.removeItem('wedwish_access_token');
      setUser(null);
      setTenant(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    const res = await apiClient.post('/auth/login', { email, password });
    if (res.data.success) {
      const { user: loggedInUser, accessToken } = res.data.data;
      localStorage.setItem('wedwish_access_token', accessToken);
      setUser(loggedInUser);
      // Fetch tenant info
      await fetchCurrentUser();
      return loggedInUser;
    }
    throw new Error(res.data.error || 'Login failed');
  };

  const register = async (formData) => {
    const res = await apiClient.post('/auth/register', formData);
    if (res.data.success) {
      const { user: registeredUser, accessToken } = res.data.data;
      localStorage.setItem('wedwish_access_token', accessToken);
      setUser(registeredUser);
      setTenant(null);
      return registeredUser;
    }
    throw new Error(res.data.error || 'Registration failed');
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (err) {
      // Continue client cleanup even if network fails
    }
    localStorage.removeItem('wedwish_access_token');
    setUser(null);
    setTenant(null);
  };

  const updateTenant = (updatedTenant) => {
    setTenant(updatedTenant);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        loading,
        login,
        register,
        logout,
        refreshUser: fetchCurrentUser,
        updateTenant,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
