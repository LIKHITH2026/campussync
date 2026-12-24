const { body, validationResult } = require('express-validator');

const ADMIN_CREATABLE_ROLES = ['coordinator', 'volunteer'];

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  next();
};

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),

  body('email').isEmail().withMessage('Valid email is required'),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),

  body('department').optional().trim(),

  body('year')
    .optional()
    .isInt({ min: 1, max: 4 })
    .withMessage('Year must be 1-4'),

  handleValidation
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),

  body('password').notEmpty().withMessage('Password is required'),

  handleValidation
];

const createUserValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),

  body('email').isEmail().withMessage('Valid email is required'),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),

  body('role')
    .isIn(ADMIN_CREATABLE_ROLES)
    .withMessage('Only coordinator and volunteer accounts can be created here'),

  body('department').optional().trim(),

  handleValidation
];

module.exports = {
  registerValidation,
  loginValidation,
  createUserValidation
};