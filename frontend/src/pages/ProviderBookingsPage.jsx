import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import SkeletonLoader from '../components/SkeletonLoader';
import { useNotification } from '../context/NotificationContext';
import { Calendar, Clock, MapPin, CheckCircle2, Play, XCircle, RefreshCw } from 'lucide-react';

const ProviderBookingsPage = () => {
  const { showToast } = useNotification();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/bookings');
      if (res.data.success) setBookings(res.data.data);
    } catch (err) {
      console.error('Error fetching provider bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      const res = await axios.put(`/api/bookings/${bookingId}/status`, { status: newStatus });
      if (res.data.success) {
        showToast(`Booking status updated to ${newStatus}`, 'success');
        fetchBookings();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filterStatus === 'ALL') return true;
    return b.status === filterStatus;
  });

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">Booking Management</span>
          <h1 className="text-2xl font-extrabold text-white mt-0.5">Incoming & Active Bookings ({bookings.length})</h1>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-800">
          {['ALL', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterStatus === status
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {loading ? (
          <SkeletonLoader type="table" count={4} />
        ) : filteredBookings.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800">
            <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400">No bookings match this filter.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b) => (
              <div key={b._id} className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-base font-bold text-white">{b.service?.title}</h3>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-xs text-slate-300">
                      Customer: <strong>{b.customer?.name}</strong> ({b.customer?.phone} | {b.customer?.email})
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xl font-black text-brand-400">${b.priceAtBooking}</span>
                    <span className="text-[10px] text-slate-500 block">Earnings Snapshot</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-brand-400" />
                    <span>Date: <strong>{b.bookingDate}</strong></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>Time: <strong>{b.startTime} - {b.endTime}</strong></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span>Location: <strong>{b.address}</strong></span>
                  </div>
                </div>

                {b.notes && (
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 italic">
                    Note: "{b.notes}"
                  </div>
                )}

                {/* State Machine Transition Actions */}
                <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-800/80 gap-3">
                  <span className="text-[11px] text-slate-500">
                    Created on {new Date(b.createdAt).toLocaleDateString()}
                  </span>

                  <div className="flex items-center space-x-2">
                    {b.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(b._id, 'ACCEPTED')}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-md shadow-emerald-500/20"
                        >
                          Accept Booking
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(b._id, 'REJECTED')}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs font-bold text-rose-400 border border-rose-500/20"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {b.status === 'ACCEPTED' && (
                      <button
                        onClick={() => handleUpdateStatus(b._id, 'IN_PROGRESS')}
                        className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white shadow-md shadow-blue-500/20 flex items-center space-x-1"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Service (In Progress)</span>
                      </button>
                    )}

                    {b.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => handleUpdateStatus(b._id, 'COMPLETED')}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-md shadow-emerald-500/20 flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Service Completed</span>
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProviderBookingsPage;
