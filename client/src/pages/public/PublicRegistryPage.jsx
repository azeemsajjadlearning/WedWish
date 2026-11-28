import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  MapPin,
  Calendar,
  Gift,
  CheckCircle,
  Search,
  ExternalLink,
  Sparkles,
  Phone,
  MessageSquare,
  AlertCircle,
  Share2,
  RefreshCw,
} from 'lucide-react';
import apiClient from '../../api/client';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { toast } from 'sonner';

export const PublicRegistryPage = () => {
  const { slug } = useParams();
  const [wedding, setWedding] = useState(null);
  const [gifts, setGifts] = useState([]);
  const [stats, setStats] = useState({ total: 0, claimed: 0, available: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOwnerPreview, setIsOwnerPreview] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [availability, setAvailability] = useState('all');

  // Claim Modal State
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedGift, setSelectedGift] = useState(null);
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimForm, setClaimForm] = useState({
    guestName: '',
    guestPhone: '',
    blessingMessage: '',
  });

  const categories = [
    'All',
    'Kitchen & Dining',
    'Home Appliances',
    'Home Decor',
    'Travel & Experiences',
    'Electronics',
    'Other',
  ];

  const fetchWeddingAndGifts = async () => {
    try {
      setLoading(true);
      setError(null);

      const cleanSlug = (slug || '').toLowerCase().trim();
      if (!cleanSlug) {
        throw new Error('Wedding registry slug is required');
      }

      // Fetch public wedding details
      const weddingRes = await apiClient.get(`/weddings/${cleanSlug}`);
      if (!weddingRes.data?.success) {
        throw new Error('Wedding registry not found');
      }
      setWedding(weddingRes.data.data.wedding);
      setIsOwnerPreview(Boolean(weddingRes.data.data.isOwnerPreview));

      // Fetch public gifts
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (availability !== 'all') params.availability = availability;
      if (search) params.search = search;

      const giftsRes = await apiClient.get(`/weddings/${cleanSlug}/gifts`, { params });
      if (giftsRes.data.success) {
        setGifts(giftsRes.data.data.gifts);
        setStats(giftsRes.data.data.stats);
      }
    } catch (err) {
      setError({
        isNetwork: !err.response,
        isUnpublished: err.response?.data?.isUnpublished,
        status: err.response?.status,
        message: err.response?.data?.error || err.message || 'Wedding registry not found or is currently private.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeddingAndGifts();
  }, [slug, selectedCategory, availability]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchWeddingAndGifts();
  };

  const openClaimModal = (gift) => {
    setSelectedGift(gift);
    setClaimForm({ guestName: '', guestPhone: '', blessingMessage: '' });
    setClaimModalOpen(true);
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!selectedGift) return;

    if (!claimForm.guestName.trim()) {
      toast.error('Please enter your name.');
      return;
    }
    if (!claimForm.guestPhone.trim()) {
      toast.error('Please enter your contact phone number.');
      return;
    }

    setClaimLoading(true);
    try {
      const res = await apiClient.post(
        `/weddings/${slug}/gifts/${selectedGift._id}/claim`,
        claimForm
      );

      if (res.data.success) {
        toast.success(res.data.message || 'Gift claimed successfully! Thank you!');
        setClaimModalOpen(false);

        // Optimistically update the claimed gift in the local state
        setGifts((prevGifts) =>
          prevGifts.map((g) =>
            g._id === selectedGift._id
              ? {
                  ...g,
                  isClaimed: true,
                  claimedBy: {
                    guestName: claimForm.guestName.trim(),
                    blessingMessage: claimForm.blessingMessage.trim(),
                    claimedAt: new Date(),
                  },
                }
              : g
          )
        );

        setStats((prev) => ({
          ...prev,
          claimed: prev.claimed + 1,
          available: Math.max(0, prev.available - 1),
        }));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to claim gift. It might already be claimed.');
      // Refresh in case it was claimed concurrently
      fetchWeddingAndGifts();
    } finally {
      setClaimLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-champagne-400 border-t-burgundy-900 rounded-full animate-spin mx-auto mb-4" />
          <p className="font-serif text-burgundy-900 text-lg">Loading Wedding Registry...</p>
        </div>
      </div>
    );
  }

  if (error || !wedding) {
    const isNetwork = error?.isNetwork;
    const isUnpublished = error?.isUnpublished;

    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-burgundy-100 text-burgundy-900 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900 mb-2">
          {isNetwork
            ? 'Connection Error'
            : isUnpublished
            ? 'Wedding Registry Currently Unpublished'
            : 'Wedding Registry Not Found'}
        </h1>
        
        <p className="text-sm text-neutral-600 max-w-md mb-6">
          {isNetwork
            ? 'Could not connect to the WedWish registry service. Please check your internet connection or click Try Again.'
            : isUnpublished
            ? 'The couple has not made this registry public yet. Please check back soon or contact the couple.'
            : error?.message || 'This wedding registry is either private, unpublished, or the link provided is invalid.'}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          {isNetwork && (
            <button
              onClick={fetchWeddingAndGifts}
              className="px-6 py-2.5 rounded-xl bg-champagne-300 text-burgundy-950 font-bold text-sm hover:bg-champagne-400 transition-colors flex items-center gap-2 border border-champagne-400 shadow-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          )}
          <Link
            to="/"
            className="px-6 py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold text-sm hover:bg-burgundy-950 transition-colors shadow-sm"
          >
            Return to WedWish Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-neutral-800 selection:bg-champagne-300 selection:text-burgundy-950">
      {/* Owner Preview Banner if wedding is unpublished but accessed by owner */}
      {(isOwnerPreview || !wedding.isPublished) && (
        <div className="bg-champagne-300 border-b border-champagne-400 px-4 py-2.5 text-center text-xs font-semibold text-burgundy-950 flex flex-wrap items-center justify-center gap-2">
          <span>👀 Couple Preview Mode: This registry is currently unpublished to the general public. Only you can view it.</span>
          <Link to="/dashboard/settings" className="underline font-bold text-burgundy-900 hover:text-black">
            Go to Settings to Publish →
          </Link>
        </div>
      )}

      {/* Public Wedding Navbar */}
      <header className="sticky top-0 z-30 bg-ivory/95 backdrop-blur-md border-b border-champagne-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-burgundy-700 fill-burgundy-700" />
            <span className="font-serif font-bold text-burgundy-900 text-lg tracking-tight">
              {wedding.brideName} & {wedding.groomName}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-neutral-500 hidden sm:inline">
              Wedding Wishlist
            </span>
            <Link
              to="/"
              className="text-xs font-serif font-semibold text-burgundy-900 hover:text-burgundy-700 underline"
            >
              Powered by WedWish
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-warmBeige border-b border-champagne-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 flex flex-col md:flex-row items-center gap-10">
          {/* Left Text Column */}
          <div className="flex-1 text-center md:text-left space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne-200/80 border border-champagne-300 text-burgundy-900 text-xs uppercase tracking-widest font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-champagne-700" />
              <span>Wedding Gift Registry</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-burgundy-900 tracking-tight leading-tight">
              {wedding.brideName} <span className="text-champagne-600">&</span> {wedding.groomName}
            </h1>

            {wedding.weddingDate && (
              <div className="flex items-center justify-center md:justify-start gap-2 text-sm sm:text-base font-semibold text-burgundy-950">
                <Calendar className="w-4 h-4 text-burgundy-700" />
                <span>
                  {new Date(wedding.weddingDate).toLocaleDateString('en-IN', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            )}

            {(wedding.venueName || wedding.venueAddress) && (
              <div className="flex items-start justify-center md:justify-start gap-2 text-xs sm:text-sm text-neutral-600 max-w-md">
                <MapPin className="w-4 h-4 text-burgundy-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-neutral-800">{wedding.venueName}</p>
                  <p className="text-neutral-500 text-xs">{wedding.venueAddress}</p>
                  {wedding.googleMapsUrl && (
                    <a
                      href={wedding.googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-burgundy-800 hover:text-burgundy-950 font-semibold underline mt-1"
                    >
                      Get Directions <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {wedding.welcomeMessage && (
              <p className="font-serif italic text-sm sm:text-base text-neutral-700 max-w-xl leading-relaxed pt-2">
                "{wedding.welcomeMessage}"
              </p>
            )}
          </div>

          {/* Right Photograph Column */}
          <div className="w-full md:w-96 shrink-0 flex justify-center">
            <div className="relative p-3 bg-white rounded-3xl border-2 border-champagne-400 shadow-luxury rotate-1 hover:rotate-0 transition-transform">
              <div className="w-72 sm:w-80 h-96 rounded-2xl overflow-hidden bg-neutral-200">
                <img
                  src={
                    wedding.coverImage ||
                    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80'
                  }
                  alt={`${wedding.brideName} and ${wedding.groomName}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-3 -right-3 bg-burgundy-900 text-champagne-300 px-3.5 py-1.5 rounded-full text-xs font-serif shadow-md border border-champagne-400">
                With Love & Joy
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gift Registry Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Registry Summary Counters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-8 border-b border-champagne-200">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
              Wedding Wishlist
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-1">
              Select an available gift to claim it. Once claimed, other guests will see it as claimed.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-champagne-100 border border-champagne-300 text-center">
              <span className="block text-lg font-serif font-bold text-burgundy-900">
                {stats.total}
              </span>
              <span className="text-[10px] uppercase font-semibold text-neutral-600">Total Gifts</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="block text-lg font-serif font-bold text-emerald-800">
                {stats.available}
              </span>
              <span className="text-[10px] uppercase font-semibold text-emerald-700">Available</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-burgundy-50 border border-burgundy-200 text-center">
              <span className="block text-lg font-serif font-bold text-burgundy-800">
                {stats.claimed}
              </span>
              <span className="text-[10px] uppercase font-semibold text-burgundy-700">Claimed</span>
            </div>
          </div>
        </div>

        {/* Search & Category Filter Tabs */}
        <div className="my-8 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Categories Tab Strip */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-burgundy-900 text-champagne-200 shadow-sm font-semibold'
                    : 'bg-white text-neutral-700 border border-champagne-200 hover:border-champagne-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search & Availability */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-60">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search gifts..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-champagne-300 rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-burgundy-700"
              />
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </form>

            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="px-3 py-1.5 bg-white border border-champagne-300 rounded-full text-xs text-neutral-700 focus:outline-none focus:ring-2 focus:ring-burgundy-700"
            >
              <option value="all">All</option>
              <option value="available">Available Only</option>
              <option value="claimed">Claimed Only</option>
            </select>
          </div>
        </div>

        {/* Gift Cards Grid */}
        {gifts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-champagne-200 my-8">
            <Gift className="w-12 h-12 text-champagne-400 mx-auto mb-3 opacity-60" />
            <h3 className="font-serif font-bold text-lg text-burgundy-900">No gifts found</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              No items match your active filters. Try resetting search or category filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 my-8">
            {gifts.map((gift) => (
              <div
                key={gift._id}
                className={`bg-white rounded-3xl border transition-all overflow-hidden flex flex-col justify-between ${
                  gift.isClaimed
                    ? 'border-neutral-200 opacity-90 shadow-sm'
                    : 'border-champagne-300 shadow-sm hover:shadow-card-hover'
                }`}
              >
                <div>
                  {/* Gift Image & Badges */}
                  <div className="relative h-56 bg-neutral-100 overflow-hidden">
                    <img
                      src={
                        gift.imageUrl ||
                        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80'
                      }
                      alt={gift.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant={gift.isClaimed ? 'claimed' : 'available'}>
                        {gift.isClaimed ? 'Claimed' : 'Available'}
                      </Badge>
                    </div>
                    {Number(gift.estimatedPrice) > 0 && (
                      <div className="absolute top-3 right-3">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 backdrop-blur-sm text-burgundy-900 shadow-sm border border-champagne-200">
                          ₹{Number(gift.estimatedPrice).toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Gift Content */}
                  <div className="p-6">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      {gift.category}
                    </span>
                    <h3 className="font-serif font-bold text-xl text-burgundy-950 mt-1 line-clamp-1">
                      {gift.title}
                    </h3>
                    {gift.description && (
                      <p className="text-xs text-neutral-600 mt-2 line-clamp-2 leading-relaxed">
                        {gift.description}
                      </p>
                    )}
                    {gift.notes && (
                      <div className="mt-2 text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded-lg border border-amber-200/50">
                        <strong>Couple's Note:</strong> {gift.notes}
                      </div>
                    )}

                    {/* Claimed Status Display */}
                    {gift.isClaimed && (
                      <div className="mt-4 p-3 rounded-2xl bg-burgundy-50 border border-burgundy-200 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-burgundy-900">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          <span>Claimed with love by {gift.claimedBy?.guestName || 'a dear guest'}</span>
                        </div>
                        {gift.claimedBy?.blessingMessage && (
                          <p className="italic text-neutral-600 text-[11px] mt-1.5 pl-5">
                            "{gift.claimedBy.blessingMessage}"
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-6 pt-0">
                  {gift.isClaimed ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl bg-neutral-100 text-neutral-400 font-semibold text-xs cursor-not-allowed"
                    >
                      Already Claimed
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openClaimModal(gift)}
                        className="flex-1 py-3 px-4 rounded-xl bg-burgundy-900 text-champagne-200 font-bold border border-champagne-400 hover:bg-burgundy-950 hover:shadow-luxury transition-all text-sm flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Gift className="w-4 h-4 text-champagne-400" />
                        <span>Claim This Gift</span>
                      </button>

                      {gift.productLink && (
                        <a
                          href={gift.productLink}
                          target="_blank"
                          rel="noreferrer"
                          className="p-3 rounded-xl border border-champagne-300 text-neutral-600 hover:text-burgundy-900 hover:bg-champagne-50 transition-colors"
                          title="View product store"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Claim Modal */}
      <Modal
        isOpen={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        title="Claim Wedding Gift"
      >
        {selectedGift && (
          <form onSubmit={handleClaimSubmit} className="space-y-4">
            <div className="p-4 bg-champagne-50 rounded-2xl border border-champagne-300">
              <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                You are claiming:
              </span>
              <h4 className="font-serif font-bold text-lg text-burgundy-900 mt-0.5">
                {selectedGift.title}
              </h4>
              {Number(selectedGift.estimatedPrice) > 0 && (
                <p className="text-xs text-neutral-600">
                  Estimated price: ₹{Number(selectedGift.estimatedPrice).toLocaleString('en-IN')}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-1">
                Your Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={claimForm.guestName}
                onChange={(e) => setClaimForm({ ...claimForm, guestName: e.target.value })}
                placeholder="e.g. Aarti & Vikram Mehta"
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              />
              <p className="text-[11px] text-neutral-500 mt-1">
                Your name will be displayed publicly on this gift item so other guests know it's claimed.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-1">
                Your Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={claimForm.guestPhone}
                onChange={(e) => setClaimForm({ ...claimForm, guestPhone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              />
              <p className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1 font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                Strict Privacy: Your phone number is strictly private and shared ONLY with the couple.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-1">
                Blessing & Congratulations Message (Optional)
              </label>
              <textarea
                rows={3}
                value={claimForm.blessingMessage}
                onChange={(e) => setClaimForm({ ...claimForm, blessingMessage: e.target.value })}
                placeholder="Wishing you a lifetime of joy, laughter, and endless love..."
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-champagne-200">
              <button
                type="button"
                onClick={() => setClaimModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={claimLoading}
                className="px-6 py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-bold border border-champagne-400 text-xs hover:bg-burgundy-950 disabled:opacity-50 shadow-md"
              >
                {claimLoading ? 'Confirming Claim...' : 'Confirm & Claim Gift'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Footer */}
      <footer className="border-t border-champagne-300 py-10 bg-warmBeige text-center text-xs text-neutral-500">
        <p className="font-serif text-sm font-semibold text-burgundy-900 mb-1">
          {wedding.brideName} & {wedding.groomName}'s Wedding Registry
        </p>
        <p>
          Celebration Registry powered by{' '}
          <Link to="/" className="text-burgundy-800 font-bold hover:underline">
            WedWish
          </Link>
        </p>
      </footer>
    </div>
  );
};
