const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Please check the event details.', errors: errors.array() });
  }
  next();
};

const createEventValidation = [
  body('title').trim().notEmpty().withMessage('Event name is required.').isLength({ max: 120 }),
  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 2000 }),
  body('eventType').trim().notEmpty().withMessage('Event type is required.').isLength({ max: 60 }),
  body('eventDate').isISO8601().withMessage('Enter a valid event date.'),
  body('startTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Enter a valid start time.'),
  body('endTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Enter a valid end time.'),
  body('expectedParticipants').isInt({ min: 1, max: 100000 }).withMessage('Enter a valid participant count.'),
  body('department').optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
  body('venue').optional({ checkFalsy: true }).isMongoId().withMessage('Select a valid venue.'),
  handleValidation
];

module.exports = { createEventValidation };
