const Availability = require('../models/Availability');
const Service = require('../models/Service');
const Appointment = require('../models/Appointment');
const {
  DAY_NAMES,
  parseTimeToMinutes,
  minutesToTime,
  parseDateOnlyUTC,
  formatDateOnlyUTC,
  getTodayLocalDateString,
  getCurrentLocalMinutes,
} = require('../utils/timeUtils');

const formatAvailability = (doc) => ({
  id: doc._id.toString(),
  dayOfWeek: doc.dayOfWeek,
  dayName: DAY_NAMES[doc.dayOfWeek],
  startTime: doc.startTime,
  endTime: doc.endTime,
  isAvailable: doc.isAvailable,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const getAvailability = async (req, res, next) => {
  try {
    const records = await Availability.find({}).sort({ dayOfWeek: 1 });
    return res.status(200).json({
      availability: records.map(formatAvailability),
    });
  } catch (error) {
    return next(error);
  }
};

const createAvailability = async (req, res, next) => {
  try {
    const { dayOfWeek, startTime, endTime, isAvailable = true } = req.body;
    const day = Number(dayOfWeek);

    const startMin = parseTimeToMinutes(startTime);
    const endMin = parseTimeToMinutes(endTime);
    if (startMin === null || endMin === null || startMin >= endMin) {
      return res.status(400).json({
        message: 'End time must be later than start time (HH:mm format).',
      });
    }

    const existing = await Availability.findOne({ dayOfWeek: day });
    if (existing) {
      return res.status(409).json({
        message: `Availability for ${DAY_NAMES[day]} already exists. Update the existing schedule instead.`,
      });
    }

    const record = await Availability.create({
      dayOfWeek: day,
      startTime: String(startTime).trim(),
      endTime: String(endTime).trim(),
      isAvailable: Boolean(isAvailable),
    });

    return res.status(201).json({
      message: 'Availability schedule created successfully.',
      availability: formatAvailability(record),
    });
  } catch (error) {
    return next(error);
  }
};

const updateAvailability = async (req, res, next) => {
  try {
    const record = await Availability.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Availability schedule not found.' });
    }

    const { startTime, endTime, isAvailable } = req.body;

    if (startTime !== undefined) record.startTime = String(startTime).trim();
    if (endTime !== undefined) record.endTime = String(endTime).trim();
    if (isAvailable !== undefined) record.isAvailable = Boolean(isAvailable);

    const startMin = parseTimeToMinutes(record.startTime);
    const endMin = parseTimeToMinutes(record.endTime);
    if (startMin === null || endMin === null || startMin >= endMin) {
      return res.status(400).json({
        message: 'End time must be later than start time (HH:mm format).',
      });
    }

    await record.save();

    return res.status(200).json({
      message: 'Availability schedule updated successfully.',
      availability: formatAvailability(record),
    });
  } catch (error) {
    return next(error);
  }
};

const getAvailableSlots = async (req, res, next) => {
  try {
    const { serviceId, date } = req.query;

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Active service not found.' });
    }

    const parsedDate = parseDateOnlyUTC(date);
    if (!parsedDate) {
      return res.status(400).json({ message: 'Please provide a valid date (YYYY-MM-DD).' });
    }

    const dateStr = formatDateOnlyUTC(parsedDate);
    const todayStr = getTodayLocalDateString();
    if (dateStr < todayStr) {
      return res.status(200).json({
        date: dateStr,
        dayOfWeek: parsedDate.getUTCDay(),
        dayName: DAY_NAMES[parsedDate.getUTCDay()],
        serviceId: service._id.toString(),
        duration: service.duration,
        isDayAvailable: false,
        slots: [],
        message: 'Cannot book appointments in the past.',
      });
    }

    const dayOfWeek = parsedDate.getUTCDay();
    const availability = await Availability.findOne({ dayOfWeek });

    if (!availability || !availability.isAvailable) {
      return res.status(200).json({
        date: dateStr,
        dayOfWeek,
        dayName: DAY_NAMES[dayOfWeek],
        serviceId: service._id.toString(),
        duration: service.duration,
        isDayAvailable: false,
        slots: [],
        message: `Closed on ${DAY_NAMES[dayOfWeek]}s.`,
      });
    }

    const workStart = parseTimeToMinutes(availability.startTime);
    const workEnd = parseTimeToMinutes(availability.endTime);
    const stepMinutes = service.duration % 30 === 0 ? 30 : 15;
    const isToday = dateStr === todayStr;
    const nowMinutes = isToday ? getCurrentLocalMinutes() : -1;

    const existingAppointments = await Appointment.find({
      appointmentDate: parsedDate,
      status: 'confirmed',
    }).select('startMinutes endMinutes');

    const slots = [];
    for (
      let slotStart = workStart;
      slotStart + service.duration <= workEnd;
      slotStart += stepMinutes
    ) {
      const slotEnd = slotStart + service.duration;
      const isPastSlot = isToday && slotStart <= nowMinutes;
      const hasOverlap = existingAppointments.some(
        (appt) => slotStart < appt.endMinutes && slotEnd > appt.startMinutes,
      );

      if (!isPastSlot) {
        slots.push({
          startTime: minutesToTime(slotStart),
          endTime: minutesToTime(slotEnd),
          available: !hasOverlap,
        });
      }
    }

    return res.status(200).json({
      date: dateStr,
      dayOfWeek,
      dayName: DAY_NAMES[dayOfWeek],
      workingHours: {
        startTime: availability.startTime,
        endTime: availability.endTime,
      },
      serviceId: service._id.toString(),
      duration: service.duration,
      isDayAvailable: true,
      slots,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAvailability,
  createAvailability,
  updateAvailability,
  getAvailableSlots,
};
