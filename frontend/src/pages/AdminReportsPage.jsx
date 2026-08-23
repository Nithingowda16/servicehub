import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import SkeletonLoader from '../components/SkeletonLoader';
import { FileSpreadsheet, Download, DollarSign, Award, Calendar, CheckCircle2 } from 'lucide-react';

const AdminReportsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await axios.get('/api/admin/dashboard');
        if (res.data.success) setData(res.data);
      } catch (err) {
        console.error('Error fetching admin reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExportCSV = () => {
    if (!data) return;
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartServiceHub_Analytics_Report_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)]">
        <Sidebar />
        <main className="flex-1 p-8"><SkeletonLoader type="card" count={3} /></main>
      </div>
    );
  }

  const { stats } = data || {};

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">Business Intelligence</span>
            <h1 className="text-2xl font-extrabold text-white mt-0.5">Platform Analytics & Financial Reports</h1>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Financial JSON Report</span>
          </button>
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" /> Executive Financial Summary
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="text-xs text-slate-400 font-semibold">Total Gross Platform Revenue</span>
              <div className="text-3xl font-black text-emerald-400">${stats?.totalRevenue || 0}</div>
              <p className="text-[11px] text-slate-500">Calculated from COMPLETED customer bookings</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="text-xs text-slate-400 font-semibold">Completed Fulfillment Rate</span>
              <div className="text-3xl font-black text-brand-400">
                {stats?.totalBookings ? Math.round((stats.completedBookings / stats.totalBookings) * 100) : 100}%
              </div>
              <p className="text-[11px] text-slate-500">{stats?.completedBookings} of {stats?.totalBookings} orders</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="text-xs text-slate-400 font-semibold">Average Order Value (AOV)</span>
              <div className="text-3xl font-black text-cyan-400">
                ${stats?.completedBookings ? Math.round(stats.totalRevenue / stats.completedBookings) : 0}
              </div>
              <p className="text-[11px] text-slate-500">Per completed service booking</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminReportsPage;
