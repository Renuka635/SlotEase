const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required.'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters long.'],
      maxlength: [100, 'Service name cannot exceed 100 characters.'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Service description cannot exceed 500 characters.'],
    },
    duration: {
      type: Number,
      required: [true, 'Service duration is required.'],
      min: [5, 'Service duration must be at least 5 minutes.'],
      max: [480, 'Service duration cannot exceed 480 minutes.'],
      validate: {
        validator: Number.isInteger,
        message: 'Service duration must be a whole number of minutes.',
      },
    },
    price: {
      type: Number,
      required: [true, 'Service price is required.'],
      min: [0, 'Service price cannot be negative.'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

serviceSchema.index({ isActive: 1, name: 1 });

const Service = mongoose.model('Service', serviceSchema);

module.exports = Service;
