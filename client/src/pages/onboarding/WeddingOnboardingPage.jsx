import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  MapPin,
  Sparkles,
  Gift,
  QrCode,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Upload,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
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

const DEFAULT_GIFT_IMAGE = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80';

export const WeddingOnboardingPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fetchingProductImage, setFetchingProductImage] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1
    brideName: 'Priya',
    groomName: 'Rahul',
    weddingDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    // Step 2
    venueName: 'The Taj Palace Grand Ballroom',
    venueAddress: 'Sardar Patel Marg, Diplomatic Enclave, New Delhi',
    googleMapsUrl: 'https://maps.google.com/?q=The+Taj+Palace+New+Delhi',
    // Step 3
    welcomeMessage: 'We are thrilled to celebrate our special day with you! Your love and blessings are our greatest gifts. Should you wish to honor us with a gift, please explore our curated registry wishlist.',
    coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80',
    theme: 'royal-burgundy',
    // Step 4
    firstGift: {
      title: '',
      category: 'Home Appliances',
      estimatedPrice: '',
      productLink: '',
      notes: '',
      imageUrl: '',
    },
    // Step 5
    customSlug: '',
    isPublished: true,
  });

  const generatedSlug = (
    formData.customSlug ||
    `${formData.brideName}-weds-${formData.groomName}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  );

  const previewPublicUrl = `${window.location.origin}/w/${generatedSlug}`;

  const handleFetchProductLink = async (url) => {
    if (!url || !url.trim() || !/^https?:\/\//i.test(url.trim())) return;
    setFetchingProductImage(true);
    try {
      const res = await apiClient.post('/gifts/preview-link', { url: url.trim() });
      if (res.data?.success && res.data.data?.imageUrl) {
        setFormData((prev) => ({
          ...prev,
          firstGift: {
            ...prev.firstGift,
            imageUrl: res.data.data.imageUrl,
            title: prev.firstGift.title?.trim() ? prev.firstGift.title : (res.data.data.title || prev.firstGift.title),
          },
        }));
        toast.success('Product image detected and loaded!');
      } else {
        toast.info('No product image detected. WedWish default gift image will be used.');
      }
    } catch {
      toast.info('Could not auto-fetch image. WedWish default gift image will be used.');
    } finally {
      setFetchingProductImage(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!formData.brideName?.trim() || !formData.groomName?.trim() || !formData.weddingDate) {
        toast.error('Please enter both bride and groom names, and the wedding date.');
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      if (formData.weddingDate < today) {
        toast.error('Wedding date cannot be in the past. Please select a future date.');
        return;
      }
    }
    if (currentStep === 4) {
      if (!formData.firstGift.title?.trim()) {
        toast.error('Gift item title is required.');
        return;
      }
      if (!formData.firstGift.category?.trim()) {
        toast.error('Gift category is required.');
        return;
      }
    }
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        ...formData,
        firstGift: formData.firstGift.title ? formData.firstGift : undefined,
      };

      const res = await apiClient.post('/weddings/onboarding', payload);
      if (res.data.success) {
        toast.success('Congratulations! Your wedding website is ready.');
        await refreshUser();
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: 1, title: 'Couple Info', icon: Heart },
    { id: 2, title: 'Venue', icon: MapPin },
    { id: 3, title: 'Website Theme', icon: Sparkles },
    { id: 4, title: 'First Gift', icon: Gift },
    { id: 5, title: 'Publish & QR', icon: QrCode },
  ];

  return (
    <div className="min-h-screen bg-warmBeige py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <span className="text-xs uppercase tracking-widest text-burgundy-800 font-semibold bg-champagne-200/80 px-3 py-1 rounded-full border border-champagne-300">
            Wedding Setup Wizard
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mt-2">
            Design Your Dream Wedding Registry
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Complete these 5 quick steps to publish your registry and start receiving blessings.
          </p>
        </div>

        {/* Stepper Progress Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-champagne-200 mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-champagne-100 -translate-y-1/2 -z-0" />
            <div
              className="absolute top-1/2 left-0 h-1 bg-burgundy-800 -translate-y-1/2 transition-all duration-300 -z-0"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            />
            {steps.map((s) => {
              const Icon = s.icon;
              const isDone = s.id < currentStep;
              const isCurrent = s.id === currentStep;
              return (
                <div key={s.id} className="relative z-10 flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-sm ${
                      isDone
                        ? 'bg-burgundy-900 text-champagne-300'
                        : isCurrent
                        ? 'bg-champagne-400 text-burgundy-950 ring-4 ring-champagne-200 font-bold'
                        : 'bg-ivory text-neutral-400 border border-champagne-300'
                    }`}
                  >
                    {isDone ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span
                    className={`text-xs mt-2 font-medium hidden sm:block ${
                      isCurrent ? 'text-burgundy-900 font-bold' : 'text-neutral-500'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-luxury border border-champagne-300">
          {/* Step 1: Couple Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-bold text-burgundy-900">Step 1: Couple Details</h2>
                <p className="text-sm text-neutral-600">Tell us who is getting married and the wedding date.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-1">Bride's Name</label>
                  <input
                    type="text"
                    required
                    value={formData.brideName}
                    onChange={(e) => setFormData({ ...formData, brideName: e.target.value })}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-1">Groom's Name</label>
                  <input
                    type="text"
                    required
                    value={formData.groomName}
                    onChange={(e) => setFormData({ ...formData, groomName: e.target.value })}
                    placeholder="e.g. Rahul Kapoor"
                    className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-1">
                  Wedding Date <span className="text-burgundy-700">*</span>
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={formData.weddingDate}
                  onChange={(e) => setFormData({ ...formData, weddingDate: e.target.value })}
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />
                <p className="text-xs text-neutral-500 mt-1">Please select today or a future date for your wedding ceremony.</p>
              </div>
            </div>
          )}

          {/* Step 2: Venue */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-bold text-burgundy-900">Step 2: Wedding Venue</h2>
                <p className="text-sm text-neutral-600">Help guests find your celebration venue easily.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-1">Venue Name</label>
                <input
                  type="text"
                  value={formData.venueName}
                  onChange={(e) => setFormData({ ...formData, venueName: e.target.value })}
                  placeholder="e.g. The Oberoi Grand Palace"
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-1">Address</label>
                <textarea
                  rows={3}
                  value={formData.venueAddress}
                  onChange={(e) => setFormData({ ...formData, venueAddress: e.target.value })}
                  placeholder="Full street address and city"
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-1">Google Maps Link</label>
                <input
                  type="url"
                  value={formData.googleMapsUrl}
                  onChange={(e) => setFormData({ ...formData, googleMapsUrl: e.target.value })}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />
              </div>
            </div>
          )}

          {/* Step 3: Website Theme & Welcome Message */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-bold text-burgundy-900">Step 3: Website Theme & Welcome Note</h2>
                <p className="text-sm text-neutral-600">Personalize how your wedding registry appears to your guests.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-2">Select Theme Aesthetic</label>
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
                        className="w-8 h-8 rounded-full mx-auto mb-2 border border-black/10 shadow-sm"
                        style={{ backgroundColor: t.color }}
                      />
                      <span className="text-xs text-neutral-800">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-1">Welcome Message to Guests</label>
                <textarea
                  rows={3}
                  value={formData.welcomeMessage}
                  onChange={(e) => setFormData({ ...formData, welcomeMessage: e.target.value })}
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />
              </div>

              {/* Cover Photograph Section with Presets & Live Preview */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-neutral-700">Cover Photograph URL</label>
                  <span className="text-xs text-burgundy-800 font-medium">Live Preview Below</span>
                </div>
                
                <input
                  type="url"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />

                {/* Preset Photography Chips */}
                <div>
                  <p className="text-xs text-neutral-500 mb-2">Or choose a luxury wedding backdrop preset:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {COVER_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setFormData({ ...formData, coverImage: preset.url })}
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

                {/* Live Preview Display Box */}
                <div className="mt-3 overflow-hidden rounded-2xl border-2 border-champagne-300 shadow-md relative bg-neutral-900 aspect-[16/7] max-h-56">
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
                      <span className="text-xs">No cover image provided</span>
                    </div>
                  )}
                  {/* Subtle Elegant Overlay Banner */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                    <span className="text-[10px] uppercase tracking-widest text-champagne-300 font-semibold mb-0.5">
                      Live Cover Preview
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
          )}

          {/* Step 4: First Gift */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-bold text-burgundy-900">Step 4: Add Your First Gift</h2>
                <p className="text-sm text-neutral-600">Add an initial wish to your registry (you can add more anytime).</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-1">
                  Gift Item Title <span className="text-burgundy-700">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.firstGift.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      firstGift: { ...formData.firstGift, title: e.target.value },
                    })
                  }
                  placeholder="e.g. Espresso Coffee Machine & Grinder"
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-1">
                    Category <span className="text-burgundy-700">*</span>
                  </label>
                  <select
                    required
                    value={formData.firstGift.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        firstGift: { ...formData.firstGift, category: e.target.value },
                      })
                    }
                    className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                  >
                    {[
                      'Kitchen & Dining',
                      'Home Appliances',
                      'Home Decor',
                      'Travel & Experiences',
                      'Electronics',
                      'Other',
                    ].map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-1">
                    Estimated Price (INR) <span className="text-xs font-normal text-neutral-400 font-sans ml-1">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.firstGift.estimatedPrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        firstGift: { ...formData.firstGift, estimatedPrice: e.target.value },
                      })
                    }
                    placeholder="e.g. 14999 (optional)"
                    className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                  />
                </div>
              </div>

              {/* Product Reference Link with Auto-Fetch */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-neutral-700">
                    Product Reference Link <span className="text-xs font-normal text-neutral-400 font-sans ml-1">(Optional)</span>
                  </label>
                  {fetchingProductImage && (
                    <span className="text-xs text-burgundy-800 flex items-center gap-1 font-semibold animate-pulse">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Fetching product image...
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.firstGift.productLink}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({
                        ...formData,
                        firstGift: { ...formData.firstGift, productLink: val },
                      });
                    }}
                    onBlur={(e) => handleFetchProductLink(e.target.value)}
                    placeholder="https://amzn.in/d/... or product link"
                    className="flex-1 px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                  />
                  <button
                    type="button"
                    disabled={fetchingProductImage || !formData.firstGift.productLink}
                    onClick={() => handleFetchProductLink(formData.firstGift.productLink)}
                    className="px-4 py-3 rounded-xl bg-champagne-200 border border-champagne-400 text-burgundy-950 font-semibold text-xs hover:bg-champagne-300 transition-colors disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                  >
                    {fetchingProductImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span>Fetch Image</span>
                  </button>
                </div>
                <p className="text-xs text-neutral-500">
                  Paste any Amazon or online store link — we will automatically fetch the high-resolution product image.
                </p>

                {/* Product Image Preview Card */}
                <div className="mt-3 p-3 bg-champagne-50/60 rounded-xl border border-champagne-200 flex items-center gap-3">
                  <div className="w-16 h-16 rounded-lg bg-white border border-champagne-300 overflow-hidden shrink-0 flex items-center justify-center p-1">
                    <img
                      src={formData.firstGift.imageUrl || DEFAULT_GIFT_IMAGE}
                      alt="Gift Preview"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = DEFAULT_GIFT_IMAGE;
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-burgundy-950">
                        {formData.firstGift.imageUrl ? 'Product Image Auto-Detected' : 'Default Gift Image'}
                      </span>
                      {formData.firstGift.imageUrl && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-semibold">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                      {formData.firstGift.imageUrl
                        ? formData.firstGift.imageUrl
                        : 'If no product link or image is detected, WedWish applies this elegant gift photo.'}
                    </p>
                  </div>
                  {formData.firstGift.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          firstGift: { ...formData.firstGift, imageUrl: '' },
                        })
                      }
                      title="Use default gift image instead"
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-neutral-700 mb-1">
                  Personal Note <span className="text-xs font-normal text-neutral-400 font-sans ml-1">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.firstGift.notes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      firstGift: { ...formData.firstGift, notes: e.target.value },
                    })
                  }
                  placeholder="e.g. For our morning coffee rituals together! (optional)"
                  className="w-full px-4 py-3 bg-champagne-50/40 border border-champagne-300 rounded-xl focus:ring-2 focus:ring-burgundy-700 text-sm font-medium"
                />
              </div>
            </div>
          )}

          {/* Step 5: Publish & QR Preview */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-bold text-burgundy-900">Step 5: Publish & QR Preview</h2>
                <p className="text-sm text-neutral-600">Review your custom link and printable QR code.</p>
              </div>

              {/* URL & QR Card */}
              <div className="bg-ivory border-2 border-champagne-300 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
                <div className="p-3 bg-white rounded-2xl border border-champagne-400 shadow-md shrink-0">
                  <QRCodeSVG
                    value={previewPublicUrl}
                    size={140}
                    fgColor="#6E1B2E"
                    level="H"
                    includeMargin
                  />
                </div>
                <div className="space-y-3 flex-1 text-center sm:text-left">
                  <h3 className="font-serif font-bold text-xl text-burgundy-900">
                    {formData.brideName} & {formData.groomName}'s Registry
                  </h3>
                  <div className="p-3 bg-white rounded-xl border border-champagne-300 font-mono text-xs text-burgundy-800 break-all select-all">
                    {previewPublicUrl}
                  </div>
                  <p className="text-xs text-neutral-500">
                    Guests can scan this QR code or click your link on their phones to view your registry and claim gifts.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-champagne-100/50 rounded-xl border border-champagne-300">
                <input
                  type="checkbox"
                  id="publishToggle"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="w-5 h-5 text-burgundy-800 rounded focus:ring-burgundy-700 border-champagne-400"
                />
                <label htmlFor="publishToggle" className="text-sm font-semibold text-burgundy-950 cursor-pointer">
                  Publish website immediately (you can toggle privacy anytime from your dashboard)
                </label>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-10 pt-6 border-t border-champagne-200 flex items-center justify-between">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-5 py-2.5 rounded-xl border border-champagne-300 text-neutral-700 font-semibold hover:bg-champagne-50 transition-colors flex items-center gap-2 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>
            ) : (
              <div />
            )}

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold border border-champagne-400 hover:bg-burgundy-950 transition-all flex items-center gap-2 text-sm shadow-md"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-burgundy-800 to-burgundy-950 text-champagne-200 font-bold border border-champagne-400 hover:shadow-luxury transition-all flex items-center gap-2 text-sm disabled:opacity-50"
              >
                {loading ? 'Finalizing Setup...' : 'Publish Wedding Website 🎉'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
