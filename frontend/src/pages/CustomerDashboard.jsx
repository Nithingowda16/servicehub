import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import SkeletonLoader from '../components/SkeletonLoader';
import { Calendar, Clock, CheckCircle2, AlertCircle, ArrowRight, Search, PlusCircle } from 'lucide-react';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get('/api/bookings');
        if (res.data.success) {
          setBookings(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching customer bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const total = bookings.length;
  const pending = bookings.filter((b) => b.status === 'PENDING').length;
  const upcoming = bookings.filter((b) => ['ACCEPTED', 'IN_PROGRESS'].includes(b.status)).length;
  const completed = bookings.filter((b) => b.status === 'COMPLETED').length;
  const cancelled = bookings.filter((b) => b.status === 'CANCELLED' || b.status === 'REJECTED').length;

  const upcomingList = bookings.filter((b) => ['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(b.status));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-400">Customer Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">Welcome back, {user?.name}!</h1>
          <p className="text-xs text-slate-400">Track active bookings, view history, and reserve services.</p>
        </div>

        <Link
          to="/services"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 hover:from-brand-500 text-xs font-bold text-white shadow-lg shadow-brand-500/20 flex items-center space-x-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Book New Service</span>
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Total Bookings</span>
          <div className="text-2xl font-black text-white">{total}</div>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-amber-400 font-semibold">Pending Approval</span>
          <div className="text-2xl font-black text-amber-400">{pending}</div>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-cyan-400 font-semibold">Upcoming / Active</span>
          <div className="text-2xl font-black text-cyan-400">{upcoming}</div>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-emerald-400 font-semibold">Completed</span>
          <div className="text-2xl font-black text-emerald-400">{completed}</div>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-500 font-semibold">Cancelled / Declined</span>
          <div className="text-2xl font-black text-slate-400">{cancelled}</div>
        </div>
      </div>

      {/* Upcoming Active Bookings List */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-400" /> Active Appointments ({upcomingList.length})
          </h2>
          <Link to="/customer/bookings" className="text-xs text-brand-400 font-bold hover:underline">
            View All History →
          </Link>
        </div>

        {loading ? (
          <SkeletonLoader type="table" count={3} />
        ) : upcomingList.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <Clock className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">No active or upcoming service bookings.</p>
            <Link to="/services" className="inline-block text-xs font-bold text-brand-400 hover:underline">
              Browse Available Services
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingList.map((b) => (
              <div
                key={b._id}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-white">{b.service?.title || 'Service Appointment'}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="text-xs text-slate-400 flex items-center space-x-4 pt-1">
                    <span>📅 {b.bookingDate}</span>
                    <span>⏰ {b.startTime} - {b.endTime}</span>
                    <span>📍 {b.address}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-black text-brand-400">${b.priceAtBooking}</div>
                  <Link
                    to="/customer/bookings"
                    className="text-[11px] font-bold text-slate-300 hover:text-white underline mt-1 block"
                  >
                    View Status Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default CustomerDashboard;
