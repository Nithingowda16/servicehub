import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, MapPin, ArrowRight } from 'lucide-react';

const ServiceCard = ({ service, onBookNow }) => {
  const providerProfile = service.providerProfile;
  const rating = providerProfile ? providerProfile.averageRating : 5.0;
  const reviewsCount = providerProfile ? providerProfile.totalReviews : 0;
  const image = service.images && service.images.length ? service.images[0] : 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600';

  return (
    <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-2xl hover:shadow-brand-500/10">
      
      <div>
        {/* Service Image Header */}
        <div className="relative h-48 overflow-hidden bg-slate-900">
          <img
            src={image}
            alt={service.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

          {/* Category Pill */}
          <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700/60 text-[11px] font-bold text-brand-300">
            {service.category?.name || 'General Service'}
          </div>

          {/* Rating Badge */}
          <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-slate-700/60 flex items-center space-x-1 text-[11px] font-bold text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{rating.toFixed(1)}</span>
            <span className="text-slate-400 text-[10px]">({reviewsCount})</span>
          </div>

          {/* Price Tag Overlay */}
          <div className="absolute bottom-3 left-3 flex items-baseline space-x-1 text-white">
            <span className="text-2xl font-black">${service.price}</span>
            <span className="text-[10px] text-slate-300 uppercase font-semibold">/ session</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-3">
          <Link
            to={`/services/${service._id}`}
            className="block text-base font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-1"
          >
            {service.title}
          </Link>

          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {service.description}
          </p>

          {/* Meta Info */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
            <div className="flex items-center space-x-1 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-brand-400" />
              <span>{service.durationMinutes || 60} mins</span>
            </div>

            <div className="flex items-center space-x-1 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span className="truncate max-w-[120px]">{service.location || 'Citywide'}</span>
            </div>
          </div>

          {/* Provider Bio snippet */}
          {service.provider && (
            <div className="flex items-center space-x-2 pt-2 text-xs">
              <img
                src={service.provider.avatar || providerProfile?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                alt={service.provider.name}
                className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-700"
              />
              <span className="text-slate-300 font-semibold truncate text-[11px]">
                {providerProfile?.businessName || service.provider.name}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="p-5 pt-0 flex items-center gap-2">
        <Link
          to={`/services/${service._id}`}
          className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-200 text-center transition-colors border border-slate-800"
        >
          Details
        </Link>
        <button
          onClick={() => onBookNow && onBookNow(service)}
          className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 hover:from-brand-500 hover:to-cyan-400 text-xs font-bold text-white flex items-center justify-center space-x-1 shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.02]"
        >
          <span>Book Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};

export default ServiceCard;
