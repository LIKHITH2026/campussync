const { body, param, validationResult } = require('express-validator');
const { VENUE_TYPES } = require('../models/Venue');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const idParam = [
  param('id').isMongoId().withMessage('Invalid venue id'),
  handleValidation
];

const createVenueValidation = [
  body('name').trim().notEmpty().withMessage('Venue name is required'),
  body('type').isIn(VENUE_TYPES).withMessage('Invalid venue type'),
  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive number'),
  body('location').optional().trim(),
  body('facilities').optional().isArray().withMessage('Facilities must be a list'),
  handleValidation
];

const updateVenueValidation = [
  param('id').isMongoId().withMessage('Invalid venue id'),
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('type').optional().isIn(VENUE_TYPES).withMessage('Invalid venue type'),
  body('capacity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive number'),
  body('facilities').optional().isArray().withMessage('Facilities must be a list'),
  body('isActive').optional().isBoolean().withMessage('isActive must be true or false'),
  handleValidation
];

module.exports = { idParam, createVenueValidation, updateVenueValidation };