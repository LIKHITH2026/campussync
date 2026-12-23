const express = require('express');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const {
  idParam,
  createVenueValidation,
  updateVenueValidation
} = require('../middleware/venueValidators');
const {
  getVenues,
  getVenue,
  createVenue,
  updateVenue,
  deleteVenue
} = require('../controllers/venueController');

const router = express.Router();

// All signed-in users can view active venues.
router.get('/', auth, getVenues);
router.get('/:id', auth, idParam, getVenue);

// Technical admin maintains the venue catalogue.
router.post('/', auth, authorize('admin'), createVenueValidation, createVenue);
router.put('/:id', auth, authorize('admin'), updateVenueValidation, updateVenue);
router.delete('/:id', auth, authorize('admin'), idParam, deleteVenue);

module.exports = router;
