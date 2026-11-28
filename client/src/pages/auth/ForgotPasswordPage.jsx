import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2, Gift } from 'lucide-react';
import apiClient from '../../api/client';
import { toast } from 'sonner';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post('/auth/forgot-password', { email });
      setSubmitted(true);
      toast.success('Password reset link sent to your email.');
    } catch (err) {
      toast.error(err.message || 'Failed to submit reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 group mb-4">
          <div className="w-11 h-11 rounded-full bg-burgundy-900 border border-champagne-400 flex items-center justify-center shadow-lg">
            <Gift className="w-5 h-5 text-champagne-300" />
          </div>
          <span className="text-2xl font-serif font-bold text-burgundy-900">Wedding Registry</span>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
          Reset Your Password
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-luxury rounded-2xl border border-champagne-200">
          {submitted ? (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-serif font-bold text-neutral-800">Check Your Email</h3>
              <p className="text-sm text-neutral-600">
                If an account exists for <strong>{email}</strong>, we've sent instructions to reset your password.
              </p>
              <Link
                to="/login"
                className="inline-block mt-4 text-sm font-semibold text-burgundy-900 underline"
              >
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-neutral-600">
                Enter your registered email address and we'll send you a link to reset your password.
              </p>
              <div>
                <label className="block text-sm font-medium text-neutral-700">Email Address</label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="couple@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 focus:outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold border border-champagne-400 hover:bg-burgundy-950 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>

              <div className="text-center pt-3">
                <Link to="/login" className="text-xs text-neutral-500 hover:text-burgundy-900 underline">
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
