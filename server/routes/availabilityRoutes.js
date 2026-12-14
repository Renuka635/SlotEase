const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getAvailability,
  createAvailability,
  updateAvailability,
  getAvailableSlots,
} = require('../controllers/availabilityController');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { isValidTimeString } = require('../utils/timeUtils');

const router = express.Router();

const timeValidator = (field) =>
  body(field)
    .trim()
    .custom((value) => isValidTimeString(value))
    .withMessage(`${field} must be in HH:mm 24-hour format.`);

router.get('/', getAvailability);

router.get(
  '/slots',
  [
    query('serviceId').isMongoId().withMessage('Valid serviceId is required.'),
    query('date')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format.'),
  ],
  validateRequest,
  getAvailableSlots,
);

router.post(
  '/',
  authMiddleware,
  adminOnly,
  [
    body('dayOfWeek')
      .isInt({ min: 0, max: 6 })
      .withMessage('dayOfWeek must be an integer between 0 (Sunday) and 6 (Saturday).'),
    timeValidator('startTime'),
    timeValidator('endTime'),
    body('isAvailable').optional().isBoolean().withMessage('isAvailable must be a boolean.'),
  ],
  validateRequest,
  createAvailability,
);

router.put(
  '/:id',
  authMiddleware,
  adminOnly,
  [
    param('id').isMongoId().withMessage('Invalid availability ID.'),
    body('startTime')
      .optional()
      .trim()
      .custom((value) => isValidTimeString(value))
      .withMessage('startTime must be in HH:mm 24-hour format.'),
    body('endTime')
      .optional()
      .trim()
      .custom((value) => isValidTimeString(value))
      .withMessage('endTime must be in HH:mm 24-hour format.'),
    body('isAvailable').optional().isBoolean().withMessage('isAvailable must be a boolean.'),
  ],
  validateRequest,
  updateAvailability,
);

module.exports = router;
