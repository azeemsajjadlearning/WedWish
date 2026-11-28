import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Settings,
  Save,
  Globe,
  MapPin,
  Heart,
  Palette,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

const COVER_PRESETS = [
  {
    name: 'Palace Mandap',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80',
  },
  {
    name: 'Royal Courtyard',
    url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=80',
  },
  {
    name: 'Champagne Floral',
    url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=80',
  },
  {
    name: 'Regal Celebration',
    url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1600&q=80',
  },
];

export const WeddingSettingsPage = () => {
  const { tenant, updateTenant } = useAuth();
  const [formData, setFormData] = useState({
    brideName: '',
    groomName: '',
    weddingDate: '',
    venueName: '',
    venueAddress: '',
    googleMapsUrl: '',
    welcomeMessage: '',
    coverImage: '',
    theme: 'royal-burgundy',
    slug: '',
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (tenant) {
      setFormData({
        brideName: tenant.brideName || '',
        groomName: tenant.groomName || '',
        weddingDate: tenant.weddingDate ? tenant.weddingDate.split('T')[0] : '',
        venueName: tenant.venueName || '',
        venueAddress: tenant.venueAddress || '',
        googleMapsUrl: tenant.googleMapsUrl || '',
        welcomeMessage: tenant.welcomeMessage || '',
        coverImage: tenant.coverImage || '',
        theme: tenant.theme || 'royal-burgundy',
        slug: tenant.slug || '',
        isPublished: Boolean(tenant.isPublished),
      });
    }
  }, [tenant]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (formData.weddingDate) {
      const today = new Date().toISOString().split('T')[0];
      if (formData.weddingDate < today) {
        toast.error('Wedding date cannot be in the past. Please select a future date.');
        return;
      }
    }
    setSaving(true);
    try {
      const res = await apiClient.put('/weddings/me', formData);
      if (res.data.success) {
        updateTenant(res.data.data.tenant);
        toast.success('Wedding settings saved successfully!');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    try {
      const res = await apiClient.put('/weddings/me/publish');
      if (res.data.success) {
        setFormData((prev) => ({ ...prev, isPublished: res.data.data.isPublished }));
        updateTenant({ ...tenant, isPublished: res.data.data.isPublished });
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to toggle publish status');
    }
  };

  const publicUrl = `${window.location.origin}/w/${formData.slug}`;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
            Wedding Settings & Personalization
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Configure couple names, celebration venue, website theme, and publication status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={`/w/${tenant?.slug}`}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl border border-champagne-300 text-sm font-semibold text-burgundy-900 hover:bg-champagne-50 transition-colors flex items-center gap-1.5"
          >
            <Globe className="w-4 h-4" />
            Live Website <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Website Status & Quick Toggle */}
      <div className="bg-white p-5 rounded-2xl border border-champagne-200 shadow-sm flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm text-neutral-800">Website Visibility</h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            {formData.isPublished
              ? 'Your website is live and viewable by guests with the link or QR code.'
              : 'Your website is currently private / unpublished.'}
          </p>
        </div>
        <button
          onClick={handleTogglePublish}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
            formData.isPublished
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-neutral-800 text-champagne-300 hover:bg-black'
          }`}
        >
          {formData.isPublished ? 'Live (Click to Unpublish)' : 'Unpublished (Click to Publish)'}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Couple & Date */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-champagne-200 shadow-sm space-y-4">
          <h2 className="text-lg font-serif font-bold text-burgundy-900 border-b border-champagne-100 pb-3">
            Couple Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Bride's Name</label>
              <input
                type="text"
                name="brideName"
                required
                value={formData.brideName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Groom's Name</label>
              <input
                type="text"
                name="groomName"
                required
                value={formData.groomName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Wedding Date <span className="text-burgundy-700">*</span>
            </label>
            <input
              type="date"
              name="weddingDate"
              required
              min={new Date().toISOString().split('T')[0]}
              value={formData.weddingDate}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
            <p className="text-xs text-neutral-500 mt-1">Please select today or a future date for your wedding celebration.</p>
          </div>
        </div>

        {/* Venue Details */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-champagne-200 shadow-sm space-y-4">
          <h2 className="text-lg font-serif font-bold text-burgundy-900 border-b border-champagne-100 pb-3">
            Celebration Venue & Directions
          </h2>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Venue Name</label>
            <input
              type="text"
              name="venueName"
              value={formData.venueName}
              onChange={handleChange}
              placeholder="e.g. The Taj Palace Ballroom"
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Venue Address</label>
            <textarea
              name="venueAddress"
              rows={2}
              value={formData.venueAddress}
              onChange={handleChange}
              placeholder="Street, City, State, PIN"
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Google Maps URL</label>
            <input
              type="url"
              name="googleMapsUrl"
              value={formData.googleMapsUrl}
              onChange={handleChange}
              placeholder="https://maps.google.com/?q=..."
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>
        </div>

        {/* Theme, Welcome & Visuals */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-champagne-200 shadow-sm space-y-4">
          <h2 className="text-lg font-serif font-bold text-burgundy-900 border-b border-champagne-100 pb-3">
            Website Theme & Guest Welcome
          </h2>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Theme Aesthetic</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'royal-burgundy', name: 'Royal Burgundy', color: '#6E1B2E' },
                { id: 'emerald-palace', name: 'Emerald Palace', color: '#064420' },
                { id: 'champagne-elegance', name: 'Champagne Gold', color: '#D4AF37' },
                { id: 'rose-gold', name: 'Rose Gold', color: '#B76E79' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, theme: t.id })}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    formData.theme === t.id
                      ? 'border-burgundy-900 ring-2 ring-burgundy-700 bg-champagne-100 font-bold'
                      : 'border-champagne-300 hover:border-champagne-500'
                  }`}
                >
                  <div
                    className="w-6 h-6 rounded-full mx-auto mb-1.5 shadow-sm"
                    style={{ backgroundColor: t.color }}
                  />
                  <span className="text-xs text-neutral-800">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Welcome Message</label>
            <textarea
              name="welcomeMessage"
              rows={3}
              value={formData.welcomeMessage}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          {/* Cover Photograph with Presets & Live Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-neutral-700">Cover Photograph URL</label>
              <span className="text-xs text-burgundy-800 font-semibold">Live Preview Below</span>
            </div>
            <input
              type="url"
              name="coverImage"
              value={formData.coverImage}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />

            {/* Presets */}
            <div>
              <p className="text-xs text-neutral-500 mb-2">Or select from curated luxury wedding photography:</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, coverImage: preset.url }))}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border text-left transition-all truncate flex items-center gap-1.5 ${
                      formData.coverImage === preset.url
                        ? 'bg-burgundy-900 text-champagne-200 border-burgundy-900 font-semibold'
                        : 'bg-white text-neutral-700 border-champagne-300 hover:bg-champagne-50'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Cover Preview */}
            <div className="mt-3 overflow-hidden rounded-2xl border-2 border-champagne-300 shadow-sm relative bg-neutral-900 aspect-[16/7] max-h-56">
              {formData.coverImage ? (
                <img
                  src={formData.coverImage}
                  alt="Wedding Cover Preview"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = COVER_PRESETS[0].url;
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 bg-neutral-800">
                  <ImageIcon className="w-8 h-8 mb-1" />
                  <span className="text-xs">No cover photograph provided</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-[10px] uppercase tracking-widest text-champagne-300 font-semibold mb-0.5">
                  Public Website Banner Preview
                </span>
                <h3 className="font-serif font-bold text-lg sm:text-xl text-champagne-100 drop-shadow">
                  {formData.brideName || 'Bride'} & {formData.groomName || 'Groom'}
                </h3>
                <p className="text-xs text-neutral-200 drop-shadow">
                  {formData.weddingDate ? new Date(formData.weddingDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Wedding Date'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Public URL Slug */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-champagne-200 shadow-sm space-y-4">
          <h2 className="text-lg font-serif font-bold text-burgundy-900 border-b border-champagne-100 pb-3">
            Public Website URL Slug
          </h2>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Custom Slug</label>
            <div className="flex rounded-xl shadow-sm">
              <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-champagne-300 bg-champagne-50 text-neutral-500 text-xs font-mono">
                {window.location.origin}/w/
              </span>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                placeholder="rahul-weds-priya"
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-r-xl text-sm font-mono focus:ring-2 focus:ring-burgundy-700"
              />
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Custom slugs can only contain lowercase letters, numbers, and hyphens.
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-xl bg-burgundy-900 text-champagne-200 font-bold border border-champagne-400 hover:bg-burgundy-950 transition-all flex items-center gap-2 text-sm shadow-md disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Settings...' : 'Save All Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
