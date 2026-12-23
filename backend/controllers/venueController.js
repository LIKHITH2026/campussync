const Venue = require('../models/Venue');

// GET /api/venues?type=lab&minCapacity=100&search=hall
exports.getVenues = async (req, res) => {
  const { type, minCapacity, search } = req.query;
  const filter = { isActive: true };

  if (type) filter.type = type;
  if (minCapacity) filter.capacity = { $gte: Number(minCapacity) };
  if (search) filter.name = { $regex: search, $options: 'i' };

  const venues = await Venue.find(filter).sort({ name: 1 });
  res.json({ count: venues.length, venues });
};

exports.getVenue = async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue || !venue.isActive) {
    return res.status(404).json({ message: 'Venue not found' });
  }
  res.json({ venue });
};

exports.createVenue = async (req, res) => {
  const { name, type, capacity, location, facilities } = req.body;

  const existing = await Venue.findOne({ name });
  if (existing) {
    return res.status(409).json({ message: 'A venue with this name already exists' });
  }

  const venue = await Venue.create({ name, type, capacity, location, facilities });
  res.status(201).json({ message: 'Venue created successfully', venue });
};

exports.updateVenue = async (req, res) => {
  const allowed = ['name', 'type', 'capacity', 'location', 'facilities', 'isActive'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const venue = await Venue.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  });

  if (!venue) {
    return res.status(404).json({ message: 'Venue not found' });
  }
  res.json({ message: 'Venue updated successfully', venue });
};

// Soft delete: keeps old bookings valid
exports.deleteVenue = async (req, res) => {
  const venue = await Venue.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!venue) {
    return res.status(404).json({ message: 'Venue not found' });
  }
  res.json({ message: 'Venue removed successfully' });
};