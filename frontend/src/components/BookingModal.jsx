import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { X, Calendar, Clock, MapPin, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

const BookingModal = ({ service, isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  // Get tomorrow date as default YYYY-MM-DD
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];

  const [bookingDate, setBookingDate] = useState(defaultDateStr);
  const [startTime, setStartTime] = useState('10:00');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !service) return null;

  const availableTimeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in to book a service', 'warning');
      return;
    }

    if (!address.trim()) {
      setError('Please provide your service location address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('/api/bookings', {
        serviceId: service._id,
        bookingDate,
        startTime,
        durationMinutes: service.durationMinutes || 60,
        address,
        notes,
      });

      if (res.data.success) {
        showToast('Booking request created successfully!', 'success');
        if (onSuccess) onSuccess(res.data.data);
        onClose();
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking failed. Slot may be unavailable.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-400">Reserve Service</span>
            <h3 className="text-lg font-bold text-white truncate max-w-xs">{service.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Summary Box */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400 block">Service Provider</span>
              <span className="text-white font-bold">{service.providerProfile?.businessName || service.provider?.name || 'Verified Provider'}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block">Locked Price</span>
              <span className="text-xl font-extrabold text-brand-400">${service.price}</span>
            </div>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1.5 text-brand-400" /> Select Date
            </label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          {/* Time Slot Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-cyan-400" /> Select Start Time Slot
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {availableTimeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setStartTime(slot)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                    startTime === slot
                      ? 'bg-brand-600 text-white border-brand-400 shadow-md shadow-brand-500/20'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Service Address Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-rose-400" /> Service Location Address
            </label>
            <input
              type="text"
              placeholder="e.g. 104 Park Avenue, Apartment 4B"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Additional Instructions / Notes (Optional)
            </label>
            <textarea
              rows="2"
              placeholder="e.g. Please ring doorbell twice, gate code #4410"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Double Booking Guarantee notice */}
          <div className="flex items-center space-x-2 text-[11px] text-slate-400 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Real-time slot availability validation prevents double bookings.</span>
          </div>

          {/* Submit Button */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 hover:from-brand-500 hover:to-cyan-400 text-xs font-bold text-white shadow-xl shadow-brand-500/25 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>Checking availability...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm & Book for ${service.price}</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default BookingModal;
