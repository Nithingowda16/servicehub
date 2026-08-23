import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ServiceCard from '../components/ServiceCard';
import BookingModal from '../components/BookingModal';
import SkeletonLoader from '../components/SkeletonLoader';
import {
  Wrench,
  Search,
  Sparkles,
  ShieldCheck,
  Zap,
  Star,
  CheckCircle2,
  Calendar,
  ArrowRight,
  TrendingUp,
  Clock,
  HeartHandshake,
  Award,
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, srvRes] = await Promise.all([
          axios.get('/api/categories'),
          axios.get('/api/services?limit=6'),
        ]);

        if (catRes.data.success) setCategories(catRes.data.data);
        if (srvRes.data.success) setFeaturedServices(srvRes.data.data);
      } catch (err) {
        console.error('Landing page fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        
        {/* Background Ambient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-500/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[350px] h-[350px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full glass-panel border border-brand-500/30 text-xs font-semibold text-brand-300 shadow-lg shadow-brand-500/10 animate-bounce">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Next-Gen Full-Stack Service Booking Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
              Book Verified Pros for <br />
              <span className="bg-gradient-to-r from-brand-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                Home Services & Maintenance
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Connecting customers with certified plumbers, electricians, AC experts, and cleaners. Real-time availability, double-booking prevention engine, and guaranteed quality.
            </p>

            {/* Search Input Box */}
            <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-4">
              <div className="glass-panel p-2 rounded-2xl border border-slate-700/80 shadow-2xl flex items-center space-x-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Try 'Deep House Cleaning', 'Leak Repair', or 'AC Servicing'..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 hover:from-brand-500 hover:to-cyan-400 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition-all flex items-center space-x-2 shrink-0"
                >
                  <span>Find Pros</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Platform Quick Badges */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-400">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Instant Confirmation</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-brand-400" />
                <span>Zero Double Booking</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Locked Pricing</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-400">Popular Taxonomy</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Browse Service Categories</h2>
          </div>
          <Link
            to="/services"
            className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center space-x-1"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <SkeletonLoader type="card" count={4} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/services?category=${encodeURIComponent(cat._id)}`}
                className="glass-card rounded-2xl p-5 text-center group border border-slate-800 hover:border-brand-500/40 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-brand-500/10 to-cyan-500/10 border border-brand-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Wrench className="w-6 h-6 text-brand-400" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">{cat.description}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* FEATURED SERVICES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">Top Booked</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Featured Professional Services</h2>
          </div>
          <Link
            to="/services"
            className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center space-x-1"
          >
            <span>Explore All 25+ Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <SkeletonLoader type="card" count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredServices.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                onBookNow={(srv) => setSelectedServiceForBooking(srv)}
              />
            ))}
          </div>
        )}
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="glass-panel py-16 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-400">Seamless Workflow</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">How Smart ServiceHub Works</h2>
            <p className="text-xs text-slate-400 mt-2">End-to-end service lifecycle from discovery to review.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            
            {/* Step 1 */}
            <div className="glass-card p-6 rounded-3xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 font-extrabold flex items-center justify-center mb-4 text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-white mb-2">Search & Select</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Filter by category, price, rating, or location to find the perfect verified provider.
              </p>
            </div>

            {/* Step 2 */}
            <div className="glass-card p-6 rounded-3xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 font-extrabold flex items-center justify-center mb-4 text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-white mb-2">Pick Slot & Book</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Choose an available date and time slot. Our backend prevents double bookings instantly.
              </p>
            </div>

            {/* Step 3 */}
            <div className="glass-card p-6 rounded-3xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 font-extrabold flex items-center justify-center mb-4 text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-white mb-2">Service Execution</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Provider accepts the request and updates progress from In Progress to Completed.
              </p>
            </div>

            {/* Step 4 */}
            <div className="glass-card p-6 rounded-3xl border border-slate-800 relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 font-extrabold flex items-center justify-center mb-4 text-sm">
                04
              </div>
              <h3 className="text-base font-bold text-white mb-2">Rate & Review</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Submit your 5-star review. Ratings update the provider's platform reputation dynamically.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* STATS BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950/40 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-black text-white">100%</div>
            <div className="text-xs text-slate-400 font-semibold mt-1">Verified Pros</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-black text-brand-400">25+</div>
            <div className="text-xs text-slate-400 font-semibold mt-1">Active Services</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-black text-cyan-400">4.9 ★</div>
            <div className="text-xs text-slate-400 font-semibold mt-1">Avg Provider Rating</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-black text-emerald-400">0</div>
            <div className="text-xs text-slate-400 font-semibold mt-1">Double Booking Conflict</div>
          </div>
        </div>
      </section>

      {/* BOOKING MODAL POPUP */}
      <BookingModal
        service={selectedServiceForBooking}
        isOpen={!!selectedServiceForBooking}
        onClose={() => setSelectedServiceForBooking(null)}
      />

    </div>
  );
};

export default LandingPage;
