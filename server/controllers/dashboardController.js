const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const User = require('../models/User');
const {
  parseDateOnlyUTC,
  getTodayLocalDateString,
  getCurrentLocalMinutes,
} = require('../utils/timeUtils');
const { formatAppointment } = require('./appointmentController');

const getDashboardData = async (req, res, next) => {
  try {
    const todayStr = getTodayLocalDateString();
    const todayDate = parseDateOnlyUTC(todayStr);
    const nowMinutes = getCurrentLocalMinutes();

    const [
      totalAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      todayAppointments,
      upcomingAppointments,
      totalServices,
      activeServices,
      totalCustomers,
      completedWithPrices,
      confirmedWithPrices,
      recentAppointments,
      upcomingToday,
    ] = await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'confirmed' }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ appointmentDate: todayDate, status: { $ne: 'cancelled' } }),
      Appointment.countDocuments({
        status: 'confirmed',
        $or: [
          { appointmentDate: { $gt: todayDate } },
          { appointmentDate: todayDate, startMinutes: { $gt: nowMinutes } },
        ],
      }),
      Service.countDocuments(),
      Service.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'customer' }),
      Appointment.find({ status: 'completed' }).populate('serviceId', 'price'),
      Appointment.find({ status: 'confirmed' }).populate('serviceId', 'price'),
      Appointment.find()
        .populate('customerId', 'name email')
        .populate('serviceId', 'name duration price')
        .sort({ createdAt: -1 })
        .limit(6),
      Appointment.find({
        appointmentDate: todayDate,
        status: 'confirmed',
      })
        .populate('customerId', 'name email')
        .populate('serviceId', 'name duration price')
        .sort({ startMinutes: 1 })
        .limit(10),
    ]);

    const completedRevenue = completedWithPrices.reduce(
      (sum, appt) => sum + (appt.serviceId?.price || 0),
      0,
    );
    const expectedRevenue = confirmedWithPrices.reduce(
      (sum, appt) => sum + (appt.serviceId?.price || 0),
      0,
    );

    return res.status(200).json({
      stats: {
        totalAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        todayAppointments,
        upcomingAppointments,
        totalServices,
        activeServices,
        totalCustomers,
        completedRevenue,
        expectedRevenue,
      },
      recentAppointments: recentAppointments.map(formatAppointment),
      upcomingToday: upcomingToday.map(formatAppointment),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDashboardData };
