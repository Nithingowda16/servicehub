import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import SkeletonLoader from '../components/SkeletonLoader';
import { useNotification } from '../context/NotificationContext';
import { Wrench, Power, Search } from 'lucide-react';

const AdminServicesPage = () => {
  const { showToast } = useNotification();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/services');
      if (res.data.success) setServices(res.data.data);
    } catch (err) {
      console.error('Error fetching admin services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleToggleStatus = async (serviceId) => {
    try {
      const res = await axios.put(`/api/admin/services/${serviceId}/toggle-status`);
      if (res.data.success) {
        showToast(res.data.message, 'info');
        fetchServices();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to toggle status', 'error');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">Content Moderation</span>
          <h1 className="text-2xl font-extrabold text-white mt-0.5">Platform Services Directory ({services.length})</h1>
        </div>

        {loading ? (
          <SkeletonLoader type="table" count={5} />
        ) : (
          <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-4 font-bold">Service Title</th>
                    <th className="p-4 font-bold">Category</th>
                    <th className="p-4 font-bold">Provider</th>
                    <th className="p-4 font-bold">Price</th>
                    <th className="p-4 font-bold">Status</th>
                    <th className="p-4 font-bold text-right">Moderation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {services.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="p-4 font-bold text-white max-w-xs truncate">{s.title}</td>
                      <td className="p-4 text-brand-300 font-semibold">{s.category?.name}</td>
                      <td className="p-4">{s.provider?.name}</td>
                      <td className="p-4 font-black text-brand-400">${s.price}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          s.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                        }`}>
                          {s.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(s._id)}
                          className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition-colors ${
                            s.isActive
                              ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20'
                              : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                          }`}
                        >
                          {s.isActive ? 'Deactivate Listing' : 'Activate Service'}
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

export default AdminServicesPage;
