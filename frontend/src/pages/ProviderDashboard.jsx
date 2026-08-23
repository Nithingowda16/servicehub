import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import SkeletonLoader from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  DollarSign,
  Calendar,
  Clock,
  Star,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  User,
  ArrowRight,
  XCircle,
} from 'lucide-react';

const ProviderDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [bRes, pRes] = await Promise.all([
        axios.get('/api/bookings'),
        axios.get('/api/providers/profile'),
      ]);

      if (bRes.data.success) setBookings(bRes.data.data);
      if (pRes.data.success) setProfile(pRes.data.data);
    } catch (err) {
      console.error('Error loading provider dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateStatus = async (bookingId, status) => {
    try {
      const res = await axios.put(`/api/bookings/${bookingId}/status`, { status });
      if (res.data.success) {
        showToast(`Booking updated to ${status}`, 'success');
        fetchDashboardData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  // Real Database Metrics Calculations
  const totalBookings = bookings.length;
  const pendingRequests = bookings.filter((b) => b.status === 'PENDING');
  const upcomingServices = bookings.filter((b) => ['ACCEPTED', 'IN_PROGRESS'].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED');
  
  // Real earnings from completed bookings
  const totalEarnings = completedBookings.reduce((sum, b) => sum + (b.priceAtBooking || 0), 0);
  const rating = user?.providerProfile?.averageRating || profile?.averageRating || 5.0;

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      
      {/* Portal Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">Provider Control Center</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
              {profile?.businessName || `${user?.name}'s Business`}
            </h1>
            <p className="text-xs text-slate-400">Manage incoming booking requests, working hours, and real platform earnings.</p>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/provider/services"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-200"
            >
              Manage Services
            </Link>
            <Link
              to="/provider/availability"
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow-lg shadow-cyan-500/20"
            >
              Update Working Schedule
            </Link>
          </div>
        </div>

        {/* Real Database Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-emerald-400 font-semibold">Total Revenue</span>
            <div className="text-2xl font-black text-emerald-400">${totalEarnings}</div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-amber-400 font-semibold">Pending Requests</span>
            <div className="text-2xl font-black text-amber-400">{pendingRequests.length}</div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-cyan-400 font-semibold">Upcoming Jobs</span>
            <div className="text-2xl font-black text-cyan-400">{upcomingServices.length}</div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-semibold">Completed</span>
            <div className="text-2xl font-black text-white">{completedBookings.length}</div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-purple-400 font-semibold">Total Bookings</span>
            <div className="text-2xl font-black text-purple-400">{totalBookings}</div>
          </div>
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-amber-300 font-semibold">Avg Rating</span>
            <div className="text-2xl font-black text-amber-400 flex items-center gap-1">
              <span>{rating.toFixed(1)}</span>
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
          </div>
        </div>

        {/* Incoming Pending Requests Queue */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" /> Incoming Requests Queue ({pendingRequests.length})
            </h2>
            <Link to="/provider/bookings" className="text-xs text-cyan-400 font-bold hover:underline">
              Manage All Requests →
            </Link>
          </div>

          {loading ? (
            <SkeletonLoader type="table" count={3} />
          ) : pendingRequests.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No pending booking requests awaiting approval.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((req) => (
                <div
                  key={req._id}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-white">{req.service?.title}</span>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-slate-300">
                      Customer: <strong>{req.customer?.name}</strong> ({req.customer?.phone})
                    </p>
                    <div className="text-xs text-slate-400 flex flex-wrap gap-4 pt-1">
                      <span>📅 {req.bookingDate}</span>
                      <span>⏰ {req.startTime} - {req.endTime}</span>
                      <span>📍 {req.address}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => handleUpdateStatus(req._id, 'ACCEPTED')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-500/20"
                    >
                      Accept Request
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(req._id, 'REJECTED')}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs font-bold text-rose-400 border border-rose-500/20"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>

    </div>
  );
};

export default ProviderDashboard;
