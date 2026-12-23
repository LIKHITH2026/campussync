const mongoose = require('mongoose');
const Task = require('../models/Task');
const User = require('../models/User');
const Event = require('../models/Event');

// Shared task population
const populateTask = (query) =>
  query
    .populate('assignedTo', 'name email role department year')
    .populate('createdBy', 'name email role department year')
    .populate('event', 'title eventDate status');

// View tasks
exports.getTasks = async (req, res) => {
  try {
    const filter = req.user.role === 'coordinator'
      ? { createdBy: req.user._id }
      : { assignedTo: req.user._id };

    const tasks = await populateTask(Task.find(filter))
      .sort({ createdAt: -1 });

    return res.json({ count: tasks.length, tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    return res.status(500).json({ message: 'Could not load tasks.' });
  }
};

// Get volunteers available for assignment
exports.getAssignableVolunteers = async (req, res) => {
  try {
    const users = await User.find({ role: 'volunteer' })
      .select('name email role department year')
      .sort({ name: 1 });

    return res.json({ count: users.length, users });
  } catch (error) {
    console.error('Get volunteers error:', error);
    return res.status(500).json({ message: 'Could not load volunteers.' });
  }
};

// Create and assign task
exports.createTask = async (req, res) => {
  try {
    const {
      title, description, assignedTo,
      dueDate, priority, event
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required.' });
    }

    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({
        message: 'Select a valid volunteer.'
      });
    }

    const volunteer = await User.findOne({
      _id: assignedTo,
      role: 'volunteer'
    });

    if (!volunteer) {
      return res.status(400).json({
        message: 'Tasks can only be assigned to volunteers.'
      });
    }

    const selectedPriority = priority || 'medium';

    if (!['low', 'medium', 'high'].includes(selectedPriority)) {
      return res.status(400).json({ message: 'Invalid task priority.' });
    }

    const parsedDueDate = dueDate ? new Date(dueDate) : null;

    if (dueDate && Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({ message: 'Invalid due date.' });
    }

    let eventId = null;

    if (event) {
      if (!mongoose.isValidObjectId(event)) {
        return res.status(400).json({ message: 'Invalid event.' });
      }

      const linkedEvent = await Event.findOne({
        _id: event,
        createdBy: req.user._id,
        status: 'published'
      });

      if (!linkedEvent) {
        return res.status(400).json({
          message: 'Select one of your published events.'
        });
      }

      eventId = linkedEvent._id;
    }

    const task = await Task.create({
      title: title.trim(),
      description: (description || '').trim(),
      assignedTo: volunteer._id,
      createdBy: req.user._id,
      event: eventId,
      dueDate: parsedDueDate,
      priority: selectedPriority
    });

    const savedTask = await populateTask(Task.findById(task._id));

    return res.status(201).json({
      message: 'Task assigned to volunteer successfully.',
      task: savedTask
    });
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({ message: 'Could not create task.' });
  }
};

// Update task status (assigned volunteer only)
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid task status.' });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const isAssignedVolunteer =
      req.user.role === 'volunteer' &&
      task.assignedTo.toString() === req.user._id.toString();

    if (!isAssignedVolunteer) {
      return res.status(403).json({
        message: 'Only the assigned volunteer can update this task.'
      });
    }

    task.status = status;
    await task.save();

    const updated = await populateTask(Task.findById(task._id));

    return res.json({
      message: 'Task status updated successfully.',
      task: updated
    });
  } catch (error) {
    console.error('Update task error:', error);
    return res.status(500).json({
      message: 'Could not update task status.'
    });
  }
};