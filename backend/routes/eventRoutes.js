const express = require('express');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { createEventValidation } = require('../middleware/eventValidators');
const {
  getPublishedEvents,
  getManagedEvents,
  createEvent,
  updateEvent,
  cancelEvent
} = require('../controllers/eventController');

const router = express.Router();

// All signed-in users can read published events.
router.get('/', auth, getPublishedEvents);

// Coordinator-only event management. Keep /manage before /:id routes.
router.get('/manage', auth, authorize('coordinator'), getManagedEvents);
router.post('/', auth, authorize('coordinator'), createEventValidation, createEvent);
router.put('/:id', auth, authorize('coordinator'), updateEvent);
router.delete('/:id', auth, authorize('coordinator'), cancelEvent);

module.exports = router;
