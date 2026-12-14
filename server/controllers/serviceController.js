const Service = require('../models/Service');
const Appointment = require('../models/Appointment');

const formatService = (service) => ({
  id: service._id.toString(),
  name: service.name,
  description: service.description,
  duration: service.duration,
  price: service.price,
  isActive: service.isActive,
  createdAt: service.createdAt,
  updatedAt: service.updatedAt,
});

const getServices = async (req, res, next) => {
  try {
    const includeInactive =
      req.query.includeInactive === 'true' &&
      req.user &&
      req.user.role === 'admin';

    const filter = includeInactive ? {} : { isActive: true };
    const services = await Service.find(filter).sort({ isActive: -1, name: 1 });

    return res.status(200).json({
      services: services.map(formatService),
    });
  } catch (error) {
    return next(error);
  }
};

const createService = async (req, res, next) => {
  try {
    const { name, description = '', duration, price, isActive = true } = req.body;

    const service = await Service.create({
      name: String(name).trim(),
      description: String(description).trim(),
      duration: Number(duration),
      price: Number(price),
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      message: 'Service created successfully.',
      service: formatService(service),
    });
  } catch (error) {
    return next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    const { name, description, duration, price, isActive } = req.body;

    if (name !== undefined) service.name = String(name).trim();
    if (description !== undefined) service.description = String(description).trim();
    if (duration !== undefined) service.duration = Number(duration);
    if (price !== undefined) service.price = Number(price);
    if (isActive !== undefined) service.isActive = Boolean(isActive);

    await service.save();

    return res.status(200).json({
      message: 'Service updated successfully.',
      service: formatService(service),
    });
  } catch (error) {
    return next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    const linkedAppointments = await Appointment.countDocuments({ serviceId: service._id });
    if (linkedAppointments > 0) {
      return res.status(409).json({
        message: 'Cannot delete a service with existing appointments. Deactivate it instead.',
      });
    }

    await service.deleteOne();
    return res.status(200).json({ message: 'Service deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getServices,
  createService,
  updateService,
  deleteService,
};
