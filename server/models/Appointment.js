const mongoose = require('mongoose');
const { isValidTimeString, parseTimeToMinutes } = require('../utils/timeUtils');

const appointmentSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required.'],
      index: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service is required.'],
      index: true,
    },
    appointmentDate: {
      type: Date,
      required: [true, 'Appointment date is required.'],
      index: true,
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
    startMinutes: {
      type: Number,
      required: true,
      min: 0,
      max: 1439,
    },
    endMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Notes cannot exceed 300 characters.'],
    },
    status: {
      type: String,
      enum: {
        values: ['confirmed', 'cancelled', 'completed'],
        message: 'Status must be confirmed, cancelled, or completed.',
      },
      default: 'confirmed',
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

appointmentSchema.pre('validate', function syncMinutes() {
  const start = parseTimeToMinutes(this.startTime);
  const end = parseTimeToMinutes(this.endTime);

  if (start !== null) {
    this.startMinutes = start;
  }
  if (end !== null) {
    this.endMinutes = end;
  }
  if (start !== null && end !== null && start >= end) {
    this.invalidate('endTime', 'End time must be later than start time.');
  }
});

// Database-level safeguard against duplicate confirmed bookings at the exact same slot.
appointmentSchema.index(
  { appointmentDate: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'confirmed' },
  },
);

appointmentSchema.index({ appointmentDate: 1, status: 1, startMinutes: 1, endMinutes: 1 });
appointmentSchema.index({ customerId: 1, appointmentDate: -1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);

module.exports = Appointment;
