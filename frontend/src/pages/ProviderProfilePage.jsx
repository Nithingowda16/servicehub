import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ServiceCard from '../components/ServiceCard';
import BookingModal from '../components/BookingModal';
import SkeletonLoader from '../components/SkeletonLoader';
import { Star, ShieldCheck, MapPin, Award, Briefcase, MessageSquare, ArrowLeft } from 'lucide-react';

const ProviderProfilePage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState(null);

  useEffect(() => {
    const fetchProviderData = async () => {
      try {
        const res = await axios.get(`/api/providers/${id}`);
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching provider profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProviderData();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <SkeletonLoader type="card" count={3} />
      </div>
    );
  }

  if (!data || !data.profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white">Provider Profile Not Found</h2>
        <Link to="/services" className="mt-4 inline-block text-xs font-bold text-brand-400">
          ← Return to Services
        </Link>
      </div>
    );
  }

  const { profile, services, reviews } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      <Link
        to="/services"
        className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Services Listing</span>
      </Link>

      {/* Provider Header Card */}
      <div className="glass-panel rounded-3xl p-8 border border-slate-800 flex flex-col md:flex-row items-center md:items-start gap-8">
        <img
          src={profile.profileImage || profile.user?.avatar}
          alt={profile.businessName}
          className="w-28 h-28 rounded-2xl object-cover ring-4 ring-brand-500/30 shrink-0"
        />

        <div className="space-y-3 text-center md:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{profile.businessName}</h1>
            {profile.isVerified && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Provider
              </span>
            )}
          </div>

          <p className="text-xs text-brand-400 font-bold">{profile.specialization}</p>

          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">{profile.description}</p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2 text-xs text-slate-300">
            <div className="flex items-center space-x-1 text-amber-400 font-bold">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{profile.averageRating.toFixed(1)} Rating</span>
              <span className="text-slate-400 font-normal">({profile.totalReviews} reviews)</span>
            </div>

            <div className="flex items-center space-x-1">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>{profile.experienceYears} Years Experience</span>
            </div>

            <div className="flex items-center space-x-1">
              <MapPin className="w-4 h-4 text-rose-400" />
              <span>{profile.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Services Offered Grid */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-brand-400" /> Services Offered ({services.length})
        </h2>

        {services.length === 0 ? (
          <p className="text-xs text-slate-400">No active services currently listed.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((srv) => (
              <ServiceCard
                key={srv._id}
                service={{ ...srv, providerProfile: profile, provider: profile.user }}
                onBookNow={(s) => setSelectedServiceForBooking(s)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Reviews List */}
      <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-amber-400" /> Customer Ratings & Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400">No reviews submitted yet.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={rev.customer?.avatar}
                      alt={rev.customer?.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-xs font-bold text-white">{rev.customer?.name}</div>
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

      <BookingModal
        service={selectedServiceForBooking}
        isOpen={!!selectedServiceForBooking}
        onClose={() => setSelectedServiceForBooking(null)}
      />

    </div>
  );
};

export default ProviderProfilePage;
