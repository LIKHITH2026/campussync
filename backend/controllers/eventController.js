const mongoose = require('mongoose');
const Event = require('../models/Event');
const Venue = require('../models/Venue');

const eventFields = 'title description eventType eventDate startTime endTime expectedParticipants department venue';

// All signed-in roles can see published events.
exports.getPublishedEvents = async (req, res) => {
  try {
    const filter = { status: 'published' };
    if (req.query.department) filter.department = req.query.department;
    const events = await Event.find(filter)
      .populate('venue', 'name type capacity location facilities')
      .populate('createdBy', 'name')
      .sort({ eventDate: 1, startTime: 1 });
    return res.json({ count: events.length, events });
  } catch (error) {
    console.error('Get published events error:', error);
    return res.status(500).json({ message: 'Could not load events.' });
  }
};

// Coordinators see events they created, including cancelled events.
exports.getManagedEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id })
      .populate('venue', 'name type capacity location')
      .sort({ createdAt: -1 });
    return res.json({ count: events.length, events });
  } catch (error) {
    console.error('Get managed events error:', error);
    return res.status(500).json({ message: 'Could not load your events.' });
  }
};

// Coordinators publish events directly; no approval inbox is used in this simplified workflow.
exports.createEvent = async (req, res) => {
  try {
    const { title, description, eventType, eventDate, startTime, endTime,
      expectedParticipants, department, venue } = req.body;

    if (endTime <= startTime) {
      return res.status(400).json({ message: 'End time must be later than start time.' });
    }

    const requestedDate = new Date(`${eventDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(requestedDate.getTime()) || requestedDate < today) {
      return res.status(400).json({ message: 'Event date cannot be in the past.' });
    }

    if (venue) {
      const activeVenue = await Venue.findOne({ _id: venue, isActive: true });
      if (!activeVenue) return res.status(400).json({ message: 'Selected venue is not available.' });
    }

    const event = await Event.create({
      title, description, eventType, eventDate: requestedDate,
      startTime, endTime, expectedParticipants: Number(expectedParticipants),
      department: department || '', venue: venue || null,
      createdBy: req.user._id, status: 'published'
    });

    const savedEvent = await Event.findById(event._id).populate('venue', 'name type capacity location');
    return res.status(201).json({ message: 'Event published successfully.', event: savedEvent });
  } catch (error) {
    console.error('Create event error:', error);
    return res.status(500).json({ message: 'Could not create event.' });
  }
};

// Coordinators can edit only events they created.
exports.updateEvent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }
    const event = await Event.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.status === 'cancelled') return res.status(400).json({ message: 'Cancelled events cannot be edited.' });

    const allowed = ['title', 'description', 'eventType', 'eventDate', 'startTime', 'endTime', 'expectedParticipants', 'department', 'venue'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) event[field] = req.body[field];
    }

    if (event.startTime && event.endTime && event.endTime <= event.startTime) {
      return res.status(400).json({ message: 'End time must be later than start time.' });
    }
    if (event.eventDate) {
      const newDate = new Date(event.eventDate);
      if (Number.isNaN(newDate.getTime())) return res.status(400).json({ message: 'Invalid event date.' });
      event.eventDate = newDate;
    }
    if (event.venue) {
      const activeVenue = await Venue.findOne({ _id: event.venue, isActive: true });
      if (!activeVenue) return res.status(400).json({ message: 'Selected venue is not available.' });
    }

    await event.save();
    const updated = await Event.findById(event._id).populate('venue', 'name type capacity location');
    return res.json({ message: 'Event updated successfully.', event: updated });
  } catch (error) {
    console.error('Update event error:', error);
    return res.status(500).json({ message: 'Could not update event.' });
  }
};

exports.cancelEvent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }
    const event = await Event.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    event.status = 'cancelled';
    await event.save();
    return res.json({ message: 'Event cancelled successfully.' });
  } catch (error) {
    console.error('Cancel event error:', error);
    return res.status(500).json({ message: 'Could not cancel event.' });
  }
};
