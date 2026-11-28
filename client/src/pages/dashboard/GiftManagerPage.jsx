import React, { useState, useEffect } from 'react';
import {
  Gift,
  Plus,
  Search,
  Edit2,
  Trash2,
  RotateCcw,
  ExternalLink,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import apiClient from '../../api/client';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { toast } from 'sonner';

export const GiftManagerPage = () => {
  const [gifts, setGifts] = useState([]);
  const [stats, setStats] = useState({ total: 0, claimed: 0, available: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGift, setEditingGift] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [fetchingLink, setFetchingLink] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Kitchen & Dining',
    description: '',
    estimatedPrice: '',
    currency: 'INR',
    productLink: '',
    notes: '',
    imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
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

  const fetchGifts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      if (search) params.search = search;

      const res = await apiClient.get('/gifts', { params });
      if (res.data.success) {
        setGifts(res.data.data.gifts);
        setStats(res.data.data.stats);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to fetch gifts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGifts();
  }, [selectedCategory, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchGifts();
  };

  const openCreateModal = () => {
    setEditingGift(null);
    setFormData({
      title: '',
      category: 'Kitchen & Dining',
      description: '',
      estimatedPrice: '',
      currency: 'INR',
      productLink: '',
      notes: '',
      imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
    });
    setModalOpen(true);
  };

  const handleFetchProductLink = async (url) => {
    if (!url || !url.trim() || !/^https?:\/\//i.test(url.trim())) return;
    setFetchingLink(true);
    try {
      const res = await apiClient.post('/gifts/preview-link', { url: url.trim() });
      if (res.data?.success && res.data.data?.imageUrl) {
        setFormData((prev) => ({
          ...prev,
          imageUrl: res.data.data.imageUrl,
          title: prev.title?.trim() ? prev.title : (res.data.data.title || prev.title),
        }));
        toast.success('Product image detected from link!');
      } else {
        toast.info('No product image detected. You can keep the default image.');
      }
    } catch {
      toast.info('Could not auto-fetch image from this link.');
    } finally {
      setFetchingLink(false);
    }
  };

  const openEditModal = (gift) => {
    setEditingGift(gift);
    setFormData({
      title: gift.title,
      category: gift.category,
      description: gift.description || '',
      estimatedPrice: gift.estimatedPrice || '',
      currency: gift.currency || 'INR',
      productLink: gift.productLink || '',
      notes: gift.notes || '',
      imageUrl: gift.imageUrl || '',
    });
    setModalOpen(true);
  };

  const handleSaveGift = async (e) => {
    e.preventDefault();
    if (!formData.title?.trim()) {
      toast.error('Gift title is required.');
      return;
    }
    if (!formData.category?.trim()) {
      toast.error('Category is required.');
      return;
    }
    setFormLoading(true);

    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        category: formData.category,
        estimatedPrice: formData.estimatedPrice ? Number(formData.estimatedPrice) : 0,
        productLink: formData.productLink?.trim() || '',
        description: formData.description?.trim() || '',
        notes: formData.notes?.trim() || '',
        imageUrl: formData.imageUrl?.trim() || undefined,
      };

      if (editingGift) {
        await apiClient.put(`/gifts/${editingGift._id}`, payload);
        toast.success('Gift updated successfully!');
      } else {
        await apiClient.post('/gifts', payload);
        toast.success('Gift added to registry!');
      }
      setModalOpen(false);
      fetchGifts();
    } catch (err) {
      toast.error(err.message || 'Failed to save gift');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteGift = async (id, title) => {
    if (!window.confirm(`Are you sure you want to remove "${title}" from your registry?`)) {
      return;
    }
    try {
      await apiClient.delete(`/gifts/${id}`);
      toast.success('Gift removed.');
      fetchGifts();
    } catch (err) {
      toast.error(err.message || 'Failed to delete gift');
    }
  };

  const handleReleaseClaim = async (id, title) => {
    if (!window.confirm(`Release claim on "${title}"? This will make the gift available for other guests again.`)) {
      return;
    }
    try {
      await apiClient.patch(`/gifts/${id}/release`);
      toast.success('Claim released. Gift is now available.');
      fetchGifts();
    } catch (err) {
      toast.error(err.message || 'Failed to release claim');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
            Gift Registry Manager
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Curate and organize unlimited wedding gifts on your registry.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold border border-champagne-400 hover:bg-burgundy-950 transition-all flex items-center gap-2 text-sm shadow-md"
        >
          <Plus className="w-4 h-4" />
          Add New Gift
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-champagne-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gifts..."
            className="w-full pl-9 pr-4 py-2 bg-champagne-50/50 border border-champagne-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-burgundy-700"
          />
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>

        {/* Category & Status Filters */}
        <div className="w-full md:w-auto flex flex-wrap items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-champagne-50/50 border border-champagne-300 rounded-xl text-xs font-medium text-neutral-700 focus:outline-none focus:ring-2 focus:ring-burgundy-700"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-champagne-50/50 border border-champagne-300 rounded-xl text-xs font-medium text-neutral-700 focus:outline-none focus:ring-2 focus:ring-burgundy-700"
          >
            <option value="all">Status: All</option>
            <option value="available">Status: Available</option>
            <option value="claimed">Status: Claimed</option>
          </select>
        </div>
      </div>

      {/* Gifts Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-champagne-400 border-t-burgundy-900 rounded-full animate-spin" />
        </div>
      ) : gifts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-champagne-200">
          <Gift className="w-12 h-12 text-champagne-400 mx-auto mb-3" />
          <h3 className="text-lg font-serif font-bold text-burgundy-900">No gifts found</h3>
          <p className="text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
            {search || selectedCategory !== 'All' || selectedStatus !== 'all'
              ? 'Try adjusting your search filters.'
              : 'Add your first gift wishlist item to get started!'}
          </p>
          <button
            onClick={openCreateModal}
            className="mt-5 px-5 py-2.5 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold text-sm"
          >
            Add a Gift
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {gifts.map((gift) => (
            <div
              key={gift._id}
              className="bg-white rounded-2xl border border-champagne-300/80 shadow-sm hover:shadow-card-hover transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 bg-neutral-100 overflow-hidden">
                  <img
                    src={gift.imageUrl || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80'}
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
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-burgundy-900 shadow-sm border border-champagne-200">
                        ₹{Number(gift.estimatedPrice).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    {gift.category}
                  </span>
                  <h3 className="font-serif font-bold text-lg text-burgundy-950 mt-1 line-clamp-1">
                    {gift.title}
                  </h3>
                  {gift.description && (
                    <p className="text-xs text-neutral-600 mt-1.5 line-clamp-2">
                      {gift.description}
                    </p>
                  )}

                  {/* If claimed, show guest info */}
                  {gift.isClaimed && gift.claimedBy && (
                    <div className="mt-4 p-3 rounded-xl bg-champagne-50 border border-champagne-200 text-xs">
                      <p className="font-semibold text-burgundy-900">
                        Claimed by: {gift.claimedBy.guestName}
                      </p>
                      <p className="text-neutral-500 text-[11px]">
                        Phone: {gift.claimedBy.guestPhone || 'Private'}
                      </p>
                      {gift.claimedBy.blessingMessage && (
                        <p className="italic text-neutral-600 text-[11px] mt-1">
                          "{gift.claimedBy.blessingMessage}"
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="px-5 py-3 border-t border-champagne-100 bg-champagne-50/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(gift)}
                    className="p-1.5 text-neutral-500 hover:text-burgundy-900 hover:bg-champagne-100 rounded-lg transition-colors"
                    title="Edit gift"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteGift(gift._id, gift.title)}
                    className="p-1.5 text-neutral-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete gift"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {gift.productLink && (
                    <a
                      href={gift.productLink}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 text-neutral-500 hover:text-burgundy-900 hover:bg-champagne-100 rounded-lg transition-colors"
                      title="View product store"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>

                {gift.isClaimed && (
                  <button
                    onClick={() => handleReleaseClaim(gift._id, gift.title)}
                    className="text-xs text-amber-700 hover:text-amber-900 font-medium flex items-center gap-1 hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Release Claim
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Gift Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGift ? 'Edit Gift Item' : 'Add Gift to Registry'}
      >
        <form onSubmit={handleSaveGift} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-1">
              Gift Title <span className="text-burgundy-700">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Le Creuset Cast Iron Dutch Oven"
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-1">
                Category <span className="text-burgundy-700">*</span>
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              >
                {categories.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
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
                value={formData.estimatedPrice}
                onChange={(e) => setFormData({ ...formData, estimatedPrice: e.target.value })}
                placeholder="e.g. 18000"
                className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              />
            </div>
          </div>

          {/* Product Reference Link with Auto-Fetch */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-neutral-700">
                Product Link (Store / Reference) <span className="text-xs font-normal text-neutral-400 font-sans ml-1">(Optional)</span>
              </label>
              {fetchingLink && (
                <span className="text-xs text-burgundy-800 flex items-center gap-1 font-semibold animate-pulse">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Fetching image...
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={formData.productLink}
                onChange={(e) => setFormData({ ...formData, productLink: e.target.value })}
                onBlur={(e) => handleFetchProductLink(e.target.value)}
                placeholder="https://amazon.in/dp/... or store URL"
                className="flex-1 px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
              />
              <button
                type="button"
                disabled={fetchingLink || !formData.productLink}
                onClick={() => handleFetchProductLink(formData.productLink)}
                className="px-3 py-2 rounded-xl bg-champagne-200 border border-champagne-400 text-burgundy-950 font-semibold text-xs hover:bg-champagne-300 transition-colors disabled:opacity-50 flex items-center gap-1.5 shrink-0"
              >
                {fetchingLink ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                <span>Fetch Image</span>
              </button>
            </div>
            <p className="text-[11px] text-neutral-500">
              Entering a link automatically fetches the product picture and name.
            </p>
          </div>

          {/* Image URL & Thumbnail Preview */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-neutral-700">
              Image URL & Preview <span className="text-xs font-normal text-neutral-400 font-sans ml-1">(Optional)</span>
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://..."
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
            {formData.imageUrl && (
              <div className="mt-2 p-2 bg-champagne-50/60 rounded-xl border border-champagne-200 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-white border border-champagne-300 overflow-hidden shrink-0 flex items-center justify-center p-1">
                  <img
                    src={formData.imageUrl}
                    alt="Product Preview"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80';
                    }}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-burgundy-950">Active Gift Thumbnail</span>
                  <p className="text-[11px] text-neutral-500 truncate">{formData.imageUrl}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-1">
              Description <span className="text-xs font-normal text-neutral-400 font-sans ml-1">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Details or specific model..."
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-1">
              Notes for Guests <span className="text-xs font-normal text-neutral-400 font-sans ml-1">(Optional)</span>
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Cherry red color preferred!"
              className="w-full px-4 py-2.5 bg-champagne-50/40 border border-champagne-300 rounded-xl text-sm focus:ring-2 focus:ring-burgundy-700"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-champagne-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-2 rounded-xl bg-burgundy-900 text-champagne-200 font-semibold border border-champagne-400 text-sm hover:bg-burgundy-950 disabled:opacity-50"
            >
              {formLoading ? 'Saving...' : editingGift ? 'Update Gift' : 'Add to Registry'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
