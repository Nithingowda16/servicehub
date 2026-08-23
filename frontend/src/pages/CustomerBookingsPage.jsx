import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StatusBadge from '../components/StatusBadge';
import ReviewModal from '../components/ReviewModal';
import SkeletonLoader from '../components/SkeletonLoader';
import { useNotification } from '../context/NotificationContext';
import { Calendar, Clock, MapPin, Star, AlertCircle, XCircle, RefreshCw } from 'lucide-react';

const CustomerBookingsPage = () => {
  const { showToast } = useNotification();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedBookingForReview, setSelectedBookingForReview] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/bookings');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      const res = await axios.put(`/api/bookings/${bookingId}/cancel`, {
        reason: 'Cancelled by customer',
      });
      if (res.data.success) {
        showToast('Booking cancelled successfully', 'info');
        fetchBookings();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel booking', 'error');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'UPCOMING') return ['ACCEPTED', 'IN_PROGRESS'].includes(b.status);
    return b.status === filterStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-brand-400">Customer Dashboard</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">My Booking History</h1>
        <p className="text-xs text-slate-400 mt-1">Manage active appointments, track status transitions, and leave reviews.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-800">
        {['ALL', 'PENDING', 'UPCOMING', 'COMPLETED', 'CANCELLED'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterStatus(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filterStatus === tab
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {tab === 'UPCOMING' ? 'Accepted & Active' : tab}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <SkeletonLoader type="table" count={4} />
      ) : filteredBookings.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800">
          <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-xs text-slate-400">No bookings match the selected status.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div
              key={booking._id}
              className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4 transition-all"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-base font-bold text-white">{booking.service?.title || 'Service'}</h3>
                    <StatusBadge status={booking.status} />
                  </div>
                  <p className="text-xs text-slate-400">
                    Provider: <strong className="text-slate-200">{booking.providerProfile?.businessName || booking.provider?.name}</strong>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xl font-black text-brand-400">${booking.priceAtBooking}</span>
                  <span className="text-[10px] text-slate-500 block">Locked Snapshot Price</span>
                </div>
              </div>

              {/* Booking Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-brand-400 shrink-0" />
                  <span>Date: <strong>{booking.bookingDate}</strong></span>
                </div>

                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Time Slot: <strong>{booking.startTime} - {booking.endTime}</strong></span>
                </div>

                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="truncate">Address: <strong>{booking.address}</strong></span>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-500">
                  Booked on {new Date(booking.createdAt).toLocaleDateString()}
                </span>

                <div className="flex items-center space-x-3">
                  {/* Cancel Action */}
                  {['PENDING', 'ACCEPTED'].includes(booking.status) && (
                    <button
                      onClick={() => handleCancelBooking(booking._id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/20 transition-colors flex items-center space-x-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel Booking</span>
                    </button>
                  )}

                  {/* Review Action */}
                  {booking.status === 'COMPLETED' && (
                    <button
                      onClick={() => setSelectedBookingForReview(booking)}
                      className="px-4 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30 transition-colors flex items-center space-x-1"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>Submit 5-Star Review</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Review Modal Popup */}
      <ReviewModal
        booking={selectedBookingForReview}
        isOpen={!!selectedBookingForReview}
        onClose={() => setSelectedBookingForReview(null)}
        onSuccess={() => fetchBookings()}
      />

    </div>
  );
};

export default CustomerBookingsPage;
