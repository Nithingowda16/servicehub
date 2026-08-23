const mongoose = require('mongoose');

const dayScheduleSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6, // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    },
    dayName: {
      type: String,
      required: true,
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    startTime: {
      type: String,
      default: '09:00', // HH:mm 24-hr format
    },
    endTime: {
      type: String,
      default: '18:00', // HH:mm 24-hr format
    },
  },
  { _id: false }
);

const availabilitySchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    weeklySchedule: [dayScheduleSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Availability', availabilitySchema);
