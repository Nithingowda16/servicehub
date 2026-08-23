import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import ServiceCard from '../components/ServiceCard';
import BookingModal from '../components/BookingModal';
import SkeletonLoader from '../components/SkeletonLoader';
import { Search, Filter, SlidersHorizontal, ChevronLeft, ChevronRight, X, RefreshCw } from 'lucide-react';

const ServicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || '';

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState(300);
  const [minRating, setMinRating] = useState('');
  const [location, setLocation] = useState('All');

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('/api/categories');
        if (res.data.success) setCategories(res.data.data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedCategory) params.append('category', selectedCategory);
      if (maxPrice < 300) params.append('maxPrice', maxPrice);
      if (minRating) params.append('rating', minRating);
      if (location && location !== 'All') params.append('location', location);
      params.append('page', page);
      params.append('limit', 9);

      const res = await axios.get(`/api/services?${params.toString()}`);
      if (res.data.success) {
        setServices(res.data.data);
        setTotalPages(res.data.totalPages || 1);
        setTotalCount(res.data.total || 0);
      }
    } catch (err) {
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [search, selectedCategory, maxPrice, minRating, location, page]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setMaxPrice(300);
    setMinRating('');
    setLocation('All');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Page Header */}
      <div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-brand-400">Marketplace Directory</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">Explore Professional Services</h1>
        <p className="text-xs text-slate-400 mt-1">Browse, filter, and book verified service providers with real-time slot checking.</p>
      </div>

      {/* Main Grid: Sidebar Filters + Services List */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Filter Sidebar */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 h-fit">
          
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-brand-400" /> Filter Services
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Search Box */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Keyword Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Title, business, keyword..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Categories Radio/Buttons */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Category Taxonomy</label>
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => {
                  setSelectedCategory('');
                  setPage(1);
                }}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  !selectedCategory ? 'bg-brand-600 text-white font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => {
                    setSelectedCategory(cat._id);
                    setPage(1);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors truncate ${
                    selectedCategory === cat._id ? 'bg-brand-600 text-white font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Max Price Slider */}
          <div>
            <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-2">
              <span>Max Price</span>
              <span className="text-brand-400 font-bold">${maxPrice}</span>
            </div>
            <input
              type="range"
              min="20"
              max="300"
              step="10"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-full accent-brand-500 bg-slate-900 h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* Minimum Rating */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Minimum Provider Rating</label>
            <select
              value={minRating}
              onChange={(e) => {
                setMinRating(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5 Stars & above</option>
              <option value="4.0">4.0 Stars & above</option>
              <option value="3.5">3.5 Stars & above</option>
            </select>
          </div>

        </div>

        {/* Right Services Listing Area */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Header Count Summary */}
          <div className="flex items-center justify-between text-xs text-slate-400 pb-2">
            <span>Showing <strong className="text-white">{services.length}</strong> of <strong className="text-white">{totalCount}</strong> services</span>
            <span>Page {page} of {totalPages}</span>
          </div>

          {loading ? (
            <SkeletonLoader type="card" count={6} />
          ) : services.length === 0 ? (
            <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800">
              <Filter className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white">No services found matching filters</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Try resetting filters or adjusting search keywords.</p>
              <button
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv) => (
                <ServiceCard
                  key={srv._id}
                  service={srv}
                  onBookNow={(s) => setSelectedServiceForBooking(s)}
                />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 pt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                    page === i + 1
                      ? 'bg-brand-600 text-white border border-brand-400'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>

      </div>

      {/* Booking Modal Popup */}
      <BookingModal
        service={selectedServiceForBooking}
        isOpen={!!selectedServiceForBooking}
        onClose={() => setSelectedServiceForBooking(null)}
      />

    </div>
  );
};

export default ServicesPage;
