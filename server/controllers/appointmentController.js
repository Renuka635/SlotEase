const Appointment = require('../models/Appointment');
const Availability = require('../models/Availability');
const Service = require('../models/Service');
const {
  DAY_NAMES,
  parseTimeToMinutes,
  minutesToTime,
  parseDateOnlyUTC,
  formatDateOnlyUTC,
  getTodayLocalDateString,
  getCurrentLocalMinutes,
} = require('../utils/timeUtils');

const formatAppointment = (doc) => {
  const serviceDoc = doc.serviceId && doc.serviceId._id ? doc.serviceId : null;
  const customerDoc = doc.customerId && doc.customerId._id ? doc.customerId : null;

  return {
    id: doc._id.toString(),
    customerId: customerDoc ? customerDoc._id.toString() : doc.customerId?.toString(),
    customer: customerDoc
      ? {
          id: customerDoc._id.toString(),
          name: customerDoc.name,
          email: customerDoc.email,
        }
      : undefined,
    serviceId: serviceDoc ? serviceDoc._id.toString() : doc.serviceId?.toString(),
    service: serviceDoc
      ? {
          id: serviceDoc._id.toString(),
          name: serviceDoc.name,
          description: serviceDoc.description,
          duration: serviceDoc.duration,
          price: serviceDoc.price,
          isActive: serviceDoc.isActive,
        }
      : undefined,
    appointmentDate: formatDateOnlyUTC(doc.appointmentDate),
    startTime: doc.startTime,
    endTime: doc.endTime,
    notes: doc.notes || '',
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};

const isAppointmentInPast = (appointmentDate, startMinutes) => {
  const dateStr = formatDateOnlyUTC(appointmentDate);
  const todayStr = getTodayLocalDateString();
  if (dateStr < todayStr) {
    return true;
  }
  if (dateStr === todayStr && startMinutes <= getCurrentLocalMinutes()) {
    return true;
  }
  return false;
};

const findOverlappingAppointment = async ({
  appointmentDate,
  startMinutes,
  endMinutes,
  excludeId = null,
}) => {
  const query = {
    appointmentDate,
    status: 'confirmed',
    startMinutes: { $lt: endMinutes },
    endMinutes: { $gt: startMinutes },
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Appointment.findOne(query).sort({ _id: 1 });
};

const createAppointment = async (req, res, next) => {
  let createdAppointment = null;

  try {
    const { serviceId, appointmentDate, startTime, notes = '' } = req.body;

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Selected service is not available.' });
    }

    const parsedDate = parseDateOnlyUTC(appointmentDate);
    if (!parsedDate) {
      return res.status(400).json({ message: 'Please provide a valid appointment date (YYYY-MM-DD).' });
    }

    const startMinutes = parseTimeToMinutes(startTime);
    if (startMinutes === null) {
      return res.status(400).json({ message: 'Start time must be in HH:mm format.' });
    }

    if (isAppointmentInPast(parsedDate, startMinutes)) {
      return res.status(400).json({ message: 'Cannot book an appointment in the past.' });
    }

    const endMinutes = startMinutes + service.duration;
    const endTime = minutesToTime(endMinutes);
    if (!endTime) {
      return res.status(400).json({ message: 'Appointment end time exceeds the same day.' });
    }

    const dayOfWeek = parsedDate.getUTCDay();
    const availability = await Availability.findOne({ dayOfWeek });
    if (!availability || !availability.isAvailable) {
      return res.status(400).json({
        message: `Appointments are not available on ${DAY_NAMES[dayOfWeek]}s.`,
      });
    }

    const workStart = parseTimeToMinutes(availability.startTime);
    const workEnd = parseTimeToMinutes(availability.endTime);
    if (startMinutes < workStart || endMinutes > workEnd) {
      return res.status(400).json({
        message: `Selected time must fall within working hours (${availability.startTime} - ${availability.endTime}).`,
      });
    }

    const existingOverlap = await findOverlappingAppointment({
      appointmentDate: parsedDate,
      startMinutes,
      endMinutes,
    });
    if (existingOverlap) {
      return res.status(409).json({
        message: 'This time slot overlaps with an existing appointment. Please pick another time.',
      });
    }

    // Create confirmed appointment; DB unique partial index guards identical start times,
    // and post-insert deterministic tie-breaking guards concurrent overlapping durations.
    createdAppointment = await Appointment.create({
      customerId: req.user.id,
      serviceId: service._id,
      appointmentDate: parsedDate,
      startTime: String(startTime).trim(),
      endTime,
      startMinutes,
      endMinutes,
      notes: typeof notes === 'string' ? notes.trim() : '',
      status: 'confirmed',
    });

    const concurrentConflicts = await Appointment.find({
      appointmentDate: parsedDate,
      status: 'confirmed',
      startMinutes: { $lt: endMinutes },
      endMinutes: { $gt: startMinutes },
    })
      .sort({ _id: 1 })
      .select('_id');

    if (
      concurrentConflicts.length > 1 &&
      concurrentConflicts[0]._id.toString() !== createdAppointment._id.toString()
    ) {
      await Appointment.deleteOne({ _id: createdAppointment._id });
      return res.status(409).json({
        message: 'This time slot was just booked by another customer. Please pick another time.',
      });
    }

    await createdAppointment.populate([
      { path: 'serviceId', select: 'name description duration price isActive' },
      { path: 'customerId', select: 'name email' },
    ]);

    return res.status(201).json({
      message: 'Appointment booked successfully.',
      appointment: formatAppointment(createdAppointment),
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        message: 'This time slot is already booked. Please choose another time.',
      });
    }
    return next(error);
  }
};

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ customerId: req.user.id })
      .populate('serviceId', 'name description duration price isActive')
      .sort({ appointmentDate: -1, startMinutes: -1 });

    return res.status(200).json({
      appointments: appointments.map(formatAppointment),
    });
  } catch (error) {
    return next(error);
  }
};

const getAllAppointments = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ['confirmed', 'cancelled', 'completed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.date) {
      const parsedDate = parseDateOnlyUTC(req.query.date);
      if (!parsedDate) {
        return res.status(400).json({ message: 'Invalid date filter (expected YYYY-MM-DD).' });
      }
      filter.appointmentDate = parsedDate;
    }

    const appointments = await Appointment.find(filter)
      .populate('customerId', 'name email')
      .populate('serviceId', 'name description duration price isActive')
      .sort({ appointmentDate: -1, startMinutes: 1 });

    return res.status(200).json({
      appointments: appointments.map(formatAppointment),
    });
  } catch (error) {
    return next(error);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    const isOwner = appointment.customerId.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'You are not authorized to cancel this appointment.',
      });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'This appointment is already cancelled.' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Completed appointments cannot be cancelled.' });
    }

    if (isAppointmentInPast(appointment.appointmentDate, appointment.startMinutes)) {
      return res.status(400).json({ message: 'Past appointments cannot be cancelled.' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate([
      { path: 'serviceId', select: 'name description duration price isActive' },
      { path: 'customerId', select: 'name email' },
    ]);

    return res.status(200).json({
      message: 'Appointment cancelled successfully.',
      appointment: formatAppointment(appointment),
    });
  } catch (error) {
    return next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    if (status === 'confirmed' && appointment.status !== 'confirmed') {
      const overlap = await findOverlappingAppointment({
        appointmentDate: appointment.appointmentDate,
        startMinutes: appointment.startMinutes,
        endMinutes: appointment.endMinutes,
        excludeId: appointment._id,
      });
      if (overlap) {
        return res.status(409).json({
          message: 'Cannot restore to confirmed because another appointment now occupies this time slot.',
        });
      }
    }

    appointment.status = status;
    await appointment.save();
    await appointment.populate([
      { path: 'serviceId', select: 'name description duration price isActive' },
      { path: 'customerId', select: 'name email' },
    ]);

    return res.status(200).json({
      message: 'Appointment status updated successfully.',
      appointment: formatAppointment(appointment),
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        message: 'Another confirmed appointment already occupies this time slot.',
      });
    }
    return next(error);
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
  formatAppointment,
};
