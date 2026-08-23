import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import SkeletonLoader from '../components/SkeletonLoader';
import { Calendar, Search } from 'lucide-react';

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (search) params.append('search', search);

      const res = await axios.get(`/api/admin/bookings?${params.toString()}`);
      if (res.data.success) setBookings(res.data.data);
    } catch (err) {
      console.error('Error fetching admin bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, search]);

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">Global Oversight</span>
          <h1 className="text-2xl font-extrabold text-white mt-0.5">Platform Bookings Directory ({bookings.length})</h1>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-slate-800">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search customer, provider, service title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
            {['ALL', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === st
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <SkeletonLoader type="table" count={5} />
        ) : (
          <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-4 font-bold">Service & Price</th>
                    <th className="p-4 font-bold">Customer</th>
                    <th className="p-4 font-bold">Provider</th>
                    <th className="p-4 font-bold">Date & Time</th>
                    <th className="p-4 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-white max-w-xs truncate">{b.service?.title}</div>
                        <div className="text-brand-400 font-extrabold">${b.priceAtBooking}</div>
                      </td>
                      <td className="p-4">
                        <div>{b.customer?.name}</div>
                        <div className="text-[10px] text-slate-400">{b.customer?.phone}</div>
                      </td>
                      <td className="p-4">
                        <div>{b.provider?.name}</div>
                        <div className="text-[10px] text-slate-400">{b.provider?.email}</div>
                      </td>
                      <td className="p-4">
                        <div>📅 {b.bookingDate}</div>
                        <div className="text-[10px] text-slate-400">⏰ {b.startTime} - {b.endTime}</div>
                      </td>
                      <td className="p-4">
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminBookingsPage;
