import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import SkeletonLoader from '../components/SkeletonLoader';
import { useNotification } from '../context/NotificationContext';
import { ShieldCheck, Search, Star, MapPin, Award } from 'lucide-react';

const AdminProvidersPage = () => {
  const { showToast } = useNotification();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/admin/providers?search=${encodeURIComponent(search)}`);
      if (res.data.success) {
        setProviders(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin providers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, [search]);

  const handleToggleVerification = async (providerProfileId) => {
    try {
      const res = await axios.put(`/api/admin/providers/${providerProfileId}/verify`);
      if (res.data.success) {
        showToast(res.data.message, 'success');
        fetchProviders();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Verification update failed', 'error');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">Verification Audit</span>
          <h1 className="text-2xl font-extrabold text-white mt-0.5">Service Providers Management ({providers.length})</h1>
        </div>

        {/* Search */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search business name, location, provider..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Providers Table */}
        {loading ? (
          <SkeletonLoader type="table" count={5} />
        ) : (
          <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-4 font-bold">Business & Provider</th>
                    <th className="p-4 font-bold">Specialization & Area</th>
                    <th className="p-4 font-bold">Rating</th>
                    <th className="p-4 font-bold">Verification Badge</th>
                    <th className="p-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {providers.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="p-4 flex items-center space-x-3">
                        <img src={p.profileImage || p.user?.avatar} alt={p.businessName} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <div className="font-bold text-white">{p.businessName}</div>
                          <div className="text-[10px] text-slate-400">Owner: {p.user?.name} ({p.user?.email})</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-200">{p.specialization}</div>
                        <div className="text-[10px] text-slate-400">{p.location} ({p.experienceYears} yrs exp)</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center text-amber-400 font-bold space-x-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{p.averageRating?.toFixed(1)}</span>
                          <span className="text-slate-500 font-normal">({p.totalReviews})</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                          p.isVerified ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          <ShieldCheck className="w-3 h-3" />
                          {p.isVerified ? 'Verified' : 'Pending Verification'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleToggleVerification(p._id)}
                          className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition-colors ${
                            p.isVerified
                              ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/20'
                              : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                          }`}
                        >
                          {p.isVerified ? 'Revoke Verification' : 'Verify Provider'}
                        </button>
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

export default AdminProvidersPage;
