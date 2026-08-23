import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import SkeletonLoader from '../components/SkeletonLoader';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { Users, ShieldCheck, Wrench, Calendar, DollarSign, TrendingUp, FolderTree, Activity } from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await axios.get('/api/admin/dashboard');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Error loading admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)]">
        <Sidebar />
        <main className="flex-1 p-8">
          <SkeletonLoader type="card" count={4} />
        </main>
      </div>
    );
  }

  const { stats, charts } = data || {};
  const COLORS = ['#f59e0b', '#06b6d4', '#3b82f6', '#10b981', '#ef4444'];

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">System Oversight</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">Platform Analytics & Control Panel</h1>
            <p className="text-xs text-slate-400">Real database aggregate metrics, revenue stream trends, and user administration.</p>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to="/admin/users"
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white"
            >
              Manage Users
            </Link>
            <Link
              to="/admin/providers"
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-lg shadow-purple-500/20"
            >
              Verify Providers
            </Link>
          </div>
        </div>

        {/* Real Database Aggregate Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" /> Total Platform Revenue
            </span>
            <div className="text-2xl font-black text-emerald-400">${stats?.totalRevenue || 0}</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-brand-400 font-semibold flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Total Registered Customers
            </span>
            <div className="text-2xl font-black text-white">{stats?.totalCustomers || 0}</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-cyan-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Total Service Providers
            </span>
            <div className="text-2xl font-black text-cyan-400">{stats?.totalProviders || 0}</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs text-purple-400 font-semibold flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Total Bookings Executed
            </span>
            <div className="text-2xl font-black text-purple-400">{stats?.totalBookings || 0}</div>
          </div>
        </div>

        {/* Recharts Graphics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Revenue & Booking Monthly Trends (Line Chart) */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> Revenue & Booking Trends Over Time
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts?.monthlyTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} name="Revenue ($)" />
                  <Line type="monotone" dataKey="bookings" stroke="#06b6d4" strokeWidth={2} name="Bookings Count" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Booking Status Distribution (Pie Chart) */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Activity className="w-4 h-4 text-cyan-400" /> Booking Status Distribution
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts?.statusDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(charts?.statusDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Popular Service Categories Bar Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <FolderTree className="w-4 h-4 text-brand-400" /> Most Popular Service Categories
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.categoryStats || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#0c8ee9" radius={[8, 8, 0, 0]} name="Active Services" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;
