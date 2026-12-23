const mongoose = require('mongoose');

const VENUE_TYPES = [
  'auditorium',
  'seminar_hall',
  'classroom',
  'lab',
  'ground',
  'other'
];

const venueSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    type: { type: String, enum: VENUE_TYPES, required: true },
    capacity: { type: Number, required: true, min: 1 },
    location: { type: String, trim: true },
    facilities: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Venue', venueSchema);
module.exports.VENUE_TYPES = VENUE_TYPES;