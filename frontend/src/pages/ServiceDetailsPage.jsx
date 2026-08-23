import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import BookingModal from '../components/BookingModal';
import SkeletonLoader from '../components/SkeletonLoader';
import {
  Star,
  Clock,
  MapPin,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Building,
  User,
  ArrowLeft,
  MessageSquare,
  Award,
} from 'lucide-react';

const ServiceDetailsPage = () => {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        const res = await axios.get(`/api/services/${id}`);
        if (res.data.success) {
          setService(res.data.data);
          
          if (res.data.data.provider?._id) {
            const revRes = await axios.get(`/api/reviews/provider/${res.data.data.provider._id}`);
            if (revRes.data.success) setReviews(revRes.data.data);
          }
        }
      } catch (err) {
        console.error('Error loading service details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchServiceDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <SkeletonLoader type="card" count={2} />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white">Service Not Found</h2>
        <Link to="/services" className="mt-4 inline-block text-xs font-bold text-brand-400">
          ← Return to Services Directory
        </Link>
      </div>
    );
  }

  const providerProfile = service.providerProfile;
  const image = service.images && service.images.length ? service.images[0] : 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=800';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Back Link */}
      <Link
        to="/services"
        className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Services Listing</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Main Content Column (2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Image & Title Header */}
          <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800">
            <div className="relative h-72 sm:h-96 bg-slate-900">
              <img src={image} alt={service.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              
              <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700 text-xs font-bold text-brand-300">
                {service.category?.name}
              </div>

              <div className="absolute bottom-6 left-6 right-6 space-y-2">
                <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                  {service.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <div className="flex items-center space-x-1 text-amber-400 font-bold">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span>{providerProfile ? providerProfile.averageRating.toFixed(1) : '5.0'}</span>
                    <span className="text-slate-400 font-normal">({providerProfile?.totalReviews || 0} reviews)</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4 text-brand-400" />
                    <span>{service.durationMinutes || 60} mins duration</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span>{service.location || 'Citywide'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Service Detailed Description */}
          <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3">Service Details & Scope</h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {service.description}
            </p>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center space-x-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-white">Quality Guarantee</div>
                  <div className="text-slate-400 text-[11px]">100% verified professional standards</div>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center space-x-3">
                <CheckCircle2 className="w-5 h-5 text-brand-400 shrink-0" />
                <div>
                  <div className="font-bold text-white">No Hidden Fees</div>
                  <div className="text-slate-400 text-[11px]">Upfront locked pricing upon booking</div>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Reviews Section */}
          <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-400" /> Customer Ratings & Reviews
              </h3>
              <span className="text-xs font-bold text-slate-400">{reviews.length} Verified Reviews</span>
            </div>

            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No customer reviews yet for this provider.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img
                          src={rev.customer?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                          alt={rev.customer?.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">{rev.customer?.name || 'Verified Customer'}</div>
                          <div className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>

                      <div className="flex items-center text-amber-400 text-xs font-bold space-x-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{rev.rating}.0</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 italic pl-11">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Action Sidebar Column */}
        <div className="space-y-6">
          
          {/* Booking Action Card */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 sticky top-28">
            <div className="flex items-baseline justify-between border-b border-slate-800 pb-4">
              <span className="text-xs text-slate-400 font-semibold">Service Price</span>
              <div className="text-right">
                <span className="text-3xl font-black text-white">${service.price}</span>
                <span className="text-xs text-slate-400 block">per appointment</span>
              </div>
            </div>

            <button
              onClick={() => setShowBookingModal(true)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-600 to-cyan-500 hover:from-brand-500 hover:to-cyan-400 text-sm font-bold text-white shadow-xl shadow-brand-500/25 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2"
            >
              <Calendar className="w-5 h-5" />
              <span>Book Appointment Now</span>
            </button>

            {/* Provider Info Profile Box */}
            {service.provider && (
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-3">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">Service Specialist</span>
                <div className="flex items-center space-x-3">
                  <img
                    src={service.provider.avatar || providerProfile?.profileImage}
                    alt={service.provider.name}
                    className="w-12 h-12 rounded-xl object-cover ring-2 ring-brand-500/30"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white">{providerProfile?.businessName || service.provider.name}</h4>
                    <p className="text-xs text-brand-400 font-semibold">{providerProfile?.specialization || 'Master Technician'}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-3">
                  {providerProfile?.description || 'Experienced service professional delivering 5-star maintenance.'}
                </p>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> {providerProfile?.experienceYears || 5}+ Yrs Exp</span>
                  <Link
                    to={`/providers/${service.provider._id}`}
                    className="text-brand-400 font-bold hover:underline"
                  >
                    View Bio →
                  </Link>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Booking Modal */}
      <BookingModal
        service={service}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
      />

    </div>
  );
};

export default ServiceDetailsPage;
