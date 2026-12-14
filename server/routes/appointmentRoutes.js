const express = require('express');
const { body, param } = require('express-validator');
const {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { isValidTimeString } = require('../utils/timeUtils');

const router = express.Router();

router.post(
  '/',
  authMiddleware,
  [
    body('serviceId').isMongoId().withMessage('Please select a valid service.'),
    body('appointmentDate')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Appointment date must be in YYYY-MM-DD format.'),
    body('startTime')
      .trim()
      .custom((value) => isValidTimeString(value))
      .withMessage('Start time must be in HH:mm 24-hour format.'),
    body('notes')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Notes cannot exceed 300 characters.'),
  ],
  validateRequest,
  createAppointment,
);

router.get('/my', authMiddleware, getMyAppointments);

router.get('/', authMiddleware, adminOnly, getAllAppointments);

router.patch(
  '/:id/cancel',
  authMiddleware,
  [param('id').isMongoId().withMessage('Invalid appointment ID.')],
  validateRequest,
  cancelAppointment,
);

router.patch(
  '/:id/status',
  authMiddleware,
  adminOnly,
  [
    param('id').isMongoId().withMessage('Invalid appointment ID.'),
    body('status')
      .isIn(['confirmed', 'cancelled', 'completed'])
      .withMessage('Status must be confirmed, cancelled, or completed.'),
  ],
  validateRequest,
  updateAppointmentStatus,
);

module.exports = router;
