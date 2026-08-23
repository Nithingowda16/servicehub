import React, { useState } from 'react';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext';
import { X, Star, AlertCircle, MessageSquare } from 'lucide-react';

const ReviewModal = ({ booking, isOpen, onClose, onSuccess }) => {
  const { showToast } = useNotification();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Please write a review comment');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('/api/reviews', {
        bookingId: booking._id,
        rating,
        comment,
      });

      if (res.data.success) {
        showToast('Thank you! Review submitted successfully.', 'success');
        if (onSuccess) onSuccess(res.data.data);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-md rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">Rate Service</span>
            <h3 className="text-base font-bold text-white truncate">{booking.service?.title || 'Completed Booking'}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Rating Star Selector */}
          <div className="text-center py-2">
            <label className="block text-xs font-semibold text-slate-300 mb-2">Tap to Rate Service</label>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 text-2xl transition-transform hover:scale-125 focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      (hoverRating || rating) >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-amber-400 mt-2 block">
              {rating === 5 ? '⭐⭐⭐⭐⭐ Exceptional!' : rating === 4 ? '⭐⭐⭐⭐ Very Good' : rating === 3 ? '⭐⭐⭐ Average' : 'Needs Improvement'}
            </span>
          </div>

          {/* Comment Text Area */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <MessageSquare className="w-3.5 h-3.5 mr-1 text-brand-400" /> Share your experience
            </label>
            <textarea
              rows="3"
              placeholder="How was the service quality, timeliness, and professionalism?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-xs font-bold text-slate-950 shadow-xl shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              {loading ? 'Submitting Review...' : 'Submit 5-Star Review'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default ReviewModal;
