
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Venue = require('../models/Venue');

// Fields used for event information.
const eventFields = 'title description eventType eventDate startTime endTime expectedParticipants department venue';

// Get all published events. All signed-in roles can view them.
exports.getPublishedEvents = async (req, res) => {
  try {
    const filter = { status: 'published' };

    // Apply department filter if one is provided.
    if (req.query.department) filter.department = req.query.department;

    const events = await Event.find(filter)
      .populate('venue', 'name type capacity location facilities')
      .populate('createdBy', 'name')
      .sort({ eventDate: 1, startTime: 1 }); // Show upcoming events first.

    return res.json({ count: events.length, events });
  } catch (error) {
    console.error('Get published events error:', error);
    return res.status(500).json({ message: 'Could not load events.' });
  }
};

// Coordinators can view events created by themselves, including cancelled events.
exports.getManagedEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id })
      .populate('venue', 'name type capacity location')
      .sort({ createdAt: -1 }); // Show recently created events first.

    return res.json({ count: events.length, events });
  } catch (error) {
    console.error('Get managed events error:', error);
    return res.status(500).json({ message: 'Could not load your events.' });
  }
};

// Create and publish a new event.
exports.createEvent = async (req, res) => {
  try {
    // Extract event details submitted from the frontend.
    const { title, description, eventType, eventDate, startTime, endTime,
      expectedParticipants, department, venue } = req.body;

    // Ensure the event end time is later than its start time.
    if (endTime <= startTime) {
      return res.status(400).json({ message: 'End time must be later than start time.' });
    }

    // Validate the event date and prevent past dates.
    const requestedDate = new Date(`${eventDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(requestedDate.getTime()) || requestedDate < today) {
      return res.status(400).json({ message: 'Event date cannot be in the past.' });
    }

    // Check whether the selected venue exists and is active.
    if (venue) {
      const activeVenue = await Venue.findOne({ _id: venue, isActive: true });
      if (!activeVenue) return res.status(400).json({ message: 'Selected venue is not available.' });
    }

    // Save the new event in MongoDB with the logged-in coordinator as its creator.
    const event = await Event.create({
      title, description, eventType, eventDate: requestedDate,
      startTime, endTime, expectedParticipants: Number(expectedParticipants),
      department: department || '', venue: venue || null,
      createdBy: req.user._id, status: 'published'
    });

    // Fetch the saved event with venue details included.
    const savedEvent = await Event.findById(event._id).populate('venue', 'name type capacity location');

    return res.status(201).json({ message: 'Event published successfully.', event: savedEvent });
  } catch (error) {
    console.error('Create event error:', error);
    return res.status(500).json({ message: 'Could not create event.' });
  }
};

// Coordinators can update only the events they created.
exports.updateEvent = async (req, res) => {
  try {
    // Validate the event ID received from the URL.
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }

    // Find the event belonging to the logged-in coordinator.
    const event = await Event.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    // Cancelled events cannot be edited.
    if (event.status === 'cancelled') return res.status(400).json({ message: 'Cancelled events cannot be edited.' });

    // Allow updates only to these fields.
    const allowed = ['title', 'description', 'eventType', 'eventDate', 'startTime', 'endTime', 'expectedParticipants', 'department', 'venue'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) event[field] = req.body[field];
    }

    // Validate the updated event timings.
    if (event.startTime && event.endTime && event.endTime <= event.startTime) {
      return res.status(400).json({ message: 'End time must be later than start time.' });
    }

    // Validate and convert the updated event date.
    if (event.eventDate) {
      const newDate = new Date(event.eventDate);
      if (Number.isNaN(newDate.getTime())) return res.status(400).json({ message: 'Invalid event date.' });
      event.eventDate = newDate;
    }

    // Ensure the updated venue is still active.
    if (event.venue) {
      const activeVenue = await Venue.findOne({ _id: event.venue, isActive: true });
      if (!activeVenue) return res.status(400).json({ message: 'Selected venue is not available.' });
    }

    // Save the updated event in MongoDB.
    await event.save();

    // Fetch the updated event along with its venue details.
    const updated = await Event.findById(event._id).populate('venue', 'name type capacity location');

    return res.json({ message: 'Event updated successfully.', event: updated });
  } catch (error) {
    console.error('Update event error:', error);
    return res.status(500).json({ message: 'Could not update event.' });
  }
};

// Cancel an event created by the logged-in coordinator.
exports.cancelEvent = async (req, res) => {
  try {
    // Validate the event ID from the URL.
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID.' });
    }

    // Find the event and verify that the current coordinator created it.
    const event = await Event.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    // Mark the event as cancelled instead of deleting it.
    event.status = 'cancelled';
    await event.save();

    return res.json({ message: 'Event cancelled successfully.' });
  } catch (error) {
    console.error('Cancel event error:', error);
    return res.status(500).json({ message: 'Could not cancel event.' });
  }
};
