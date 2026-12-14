const express = require('express');
const { body, param } = require('express-validator');
const {
  getServices,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { authMiddleware, adminOnly, optionalAuth } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

const serviceBodyRules = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Service name must be between 2 and 100 characters.'),
  body('description')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters.'),
  body('duration')
    .isInt({ min: 5, max: 480 })
    .withMessage('Duration must be a whole number between 5 and 480 minutes.'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be 0 or greater.'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean.'),
];

const serviceUpdateRules = [
  param('id').isMongoId().withMessage('Invalid service ID.'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Service name must be between 2 and 100 characters.'),
  body('description')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters.'),
  body('duration')
    .optional()
    .isInt({ min: 5, max: 480 })
    .withMessage('Duration must be a whole number between 5 and 480 minutes.'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be 0 or greater.'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean.'),
];

router.get('/', optionalAuth, getServices);
router.post('/', authMiddleware, adminOnly, serviceBodyRules, validateRequest, createService);
router.put('/:id', authMiddleware, adminOnly, serviceUpdateRules, validateRequest, updateService);
router.delete(
  '/:id',
  authMiddleware,
  adminOnly,
  [param('id').isMongoId().withMessage('Invalid service ID.')],
  validateRequest,
  deleteService,
);

module.exports = router;
