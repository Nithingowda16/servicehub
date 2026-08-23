import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Clock, Save, CheckCircle2, XCircle } from 'lucide-react';

const ProviderAvailabilityPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const defaultSchedule = [
    { dayOfWeek: 0, dayName: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '18:00' },
    { dayOfWeek: 1, dayName: 'Monday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
    { dayOfWeek: 2, dayName: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
    { dayOfWeek: 3, dayName: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
    { dayOfWeek: 4, dayName: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
    { dayOfWeek: 5, dayName: 'Friday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
    { dayOfWeek: 6, dayName: 'Saturday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
  ];

  const [schedule, setSchedule] = useState(defaultSchedule);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const res = await axios.get(`/api/availability/${user._id}`);
        if (res.data.success && res.data.data.weeklySchedule?.length) {
          setSchedule(res.data.data.weeklySchedule);
        }
      } catch (err) {
        console.error('Error loading schedule:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAvailability();
  }, [user._id]);

  const handleToggleDay = (index) => {
    setSchedule((prev) =>
      prev.map((day, i) => (i === index ? { ...day, isAvailable: !day.isAvailable } : day))
    );
  };

  const handleTimeChange = (index, field, value) => {
    setSchedule((prev) =>
      prev.map((day, i) => (i === index ? { ...day, [field]: value } : day))
    );
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.put('/api/availability', { weeklySchedule: schedule });
      if (res.data.success) {
        showToast('Weekly working availability updated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save schedule', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">Time Scheduler</span>
            <h1 className="text-2xl font-extrabold text-white mt-0.5">Weekly Working Schedule</h1>
            <p className="text-xs text-slate-400">Configure your operating hours. Slots outside working hours are blocked automatically.</p>
          </div>

          <button
            onClick={handleSaveSchedule}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 flex items-center space-x-2 shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Schedule'}</span>
          </button>
        </div>

        <form onSubmit={handleSaveSchedule} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="space-y-3">
            {schedule.map((day, index) => (
              <div
                key={day.dayName}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  day.isAvailable
                    ? 'bg-slate-900/80 border-slate-800'
                    : 'bg-slate-950/40 border-slate-900 opacity-60'
                }`}
              >
                <div className="flex items-center space-x-4 min-w-[150px]">
                  <button
                    type="button"
                    onClick={() => handleToggleDay(index)}
                    className={`w-10 h-6 rounded-full transition-colors relative ${
                      day.isAvailable ? 'bg-cyan-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                        day.isAvailable ? 'right-1' : 'left-1'
                      }`}
                    />
                  </button>
                  <span className="text-sm font-bold text-white">{day.dayName}</span>
                </div>

                {day.isAvailable ? (
                  <div className="flex items-center space-x-3 text-xs text-slate-300">
                    <span>Working Hours:</span>
                    <input
                      type="time"
                      value={day.startTime}
                      onChange={(e) => handleTimeChange(index, 'startTime', e.target.value)}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
                    />
                    <span>to</span>
                    <input
                      type="time"
                      value={day.endTime}
                      onChange={(e) => handleTimeChange(index, 'endTime', e.target.value)}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white"
                    />
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-rose-400">Unavailable / Off Day</span>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow-lg shadow-cyan-500/20"
            >
              {saving ? 'Saving...' : 'Save Availability Schedule'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default ProviderAvailabilityPage;
