import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import SkeletonLoader from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Briefcase, Plus, Edit2, Trash2, Power, Clock, DollarSign, X } from 'lucide-react';

const ProviderServicesPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // Service form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(100);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [location, setLocation] = useState('Citywide');
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const [srvRes, catRes] = await Promise.all([
        axios.get(`/api/services?providerId=${user._id}`),
        axios.get('/api/categories'),
      ]);

      if (srvRes.data.success) setServices(srvRes.data.data);
      if (catRes.data.success) {
        setCategories(catRes.data.data);
        if (catRes.data.data.length > 0 && !category) {
          setCategory(catRes.data.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Error fetching provider services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openCreateModal = () => {
    setEditingService(null);
    setTitle('');
    setDescription('');
    setPrice(100);
    setDurationMinutes(60);
    setLocation('Citywide');
    if (categories.length > 0) setCategory(categories[0]._id);
    setShowModal(true);
  };

  const openEditModal = (srv) => {
    setEditingService(srv);
    setTitle(srv.title);
    setCategory(srv.category?._id || srv.category);
    setDescription(srv.description);
    setPrice(srv.price);
    setDurationMinutes(srv.durationMinutes || 60);
    setLocation(srv.location || 'Citywide');
    setShowModal(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);

    const payload = {
      title,
      category,
      description,
      price: Number(price),
      durationMinutes: Number(durationMinutes),
      location,
    };

    try {
      if (editingService) {
        const res = await axios.put(`/api/services/${editingService._id}`, payload);
        if (res.data.success) {
          showToast('Service updated successfully', 'success');
        }
      } else {
        const res = await axios.post('/api/services', payload);
        if (res.data.success) {
          showToast('New service published successfully!', 'success');
        }
      }
      setShowModal(false);
      fetchServices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save service', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleToggleActive = async (srvId) => {
    try {
      const res = await axios.delete(`/api/services/${srvId}`);
      if (res.data.success) {
        showToast(res.data.message, 'info');
        fetchServices();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update service status', 'error');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">Service Management</span>
            <h1 className="text-2xl font-extrabold text-white mt-0.5">My Offered Services ({services.length})</h1>
            <p className="text-xs text-slate-400">Create, edit pricing, or toggle visibility of your service listings.</p>
          </div>

          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 hover:from-brand-500 text-xs font-bold text-white shadow-lg shadow-brand-500/20 flex items-center space-x-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Service</span>
          </button>
        </div>

        {/* Services Table/List */}
        {loading ? (
          <SkeletonLoader type="table" count={4} />
        ) : services.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 space-y-3">
            <Briefcase className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-sm font-bold text-white">No services created yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">Create your first service offering to start receiving customer bookings.</p>
            <button
              onClick={openCreateModal}
              className="px-4 py-2 rounded-xl bg-brand-600 text-xs font-bold text-white"
            >
              Create Service Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((srv) => (
              <div key={srv._id} className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-brand-300 uppercase tracking-wider px-2 py-0.5 bg-brand-500/10 rounded-md">
                      {srv.category?.name || 'Category'}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">{srv.title}</h3>
                  </div>

                  <div className="text-right">
                    <span className="text-2xl font-black text-brand-400">${srv.price}</span>
                    <span className="text-[10px] text-slate-400 block">{srv.durationMinutes || 60} mins</span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{srv.description}</p>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleToggleActive(srv._id)}
                    className={`flex items-center space-x-1 font-bold ${
                      srv.isActive ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{srv.isActive ? 'Active & Visible' : 'Deactivated'}</span>
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openEditModal(srv)}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>

      {/* Add / Edit Service Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-md rounded-3xl border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                {editingService ? 'Edit Service Listing' : 'Publish New Service'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Service Title</label>
                <input
                  type="text"
                  placeholder="e.g. Master Plumbing & Drain Snaking"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
                  required
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Price ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    min="15"
                    step="15"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Description</label>
                <textarea
                  rows="3"
                  placeholder="Describe scope, tools included, and warranty details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 text-xs font-bold text-white"
                >
                  {submitLoading ? 'Saving...' : editingService ? 'Update Service' : 'Publish Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProviderServicesPage;
