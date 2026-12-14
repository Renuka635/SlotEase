const mongoose = require('mongoose');
const { isValidTimeString, parseTimeToMinutes } = require('../utils/timeUtils');

const availabilitySchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: Number,
      required: [true, 'Day of week is required.'],
      unique: true,
      min: [0, 'Day of week must be between 0 (Sunday) and 6 (Saturday).'],
      max: [6, 'Day of week must be between 0 (Sunday) and 6 (Saturday).'],
      validate: {
        validator: Number.isInteger,
        message: 'Day of week must be an integer between 0 and 6.',
      },
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required.'],
      trim: true,
      validate: {
        validator: isValidTimeString,
        message: 'Start time must be in HH:mm 24-hour format.',
      },
    },
    endTime: {
      type: String,
      required: [true, 'End time is required.'],
      trim: true,
      validate: {
        validator: isValidTimeString,
        message: 'End time must be in HH:mm 24-hour format.',
      },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

availabilitySchema.pre('validate', function validateTimeRange() {
  const start = parseTimeToMinutes(this.startTime);
  const end = parseTimeToMinutes(this.endTime);

  if (start !== null && end !== null && start >= end) {
    this.invalidate('endTime', 'End time must be later than start time.');
  }
});

const Availability = mongoose.model('Availability', availabilitySchema);

module.exports = Availability;
