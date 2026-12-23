const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    eventType: { type: String, required: true, trim: true, maxlength: 60 },
    eventDate: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    expectedParticipants: { type: Number, required: true, min: 1 },
    department: { type: String, trim: true, maxlength: 100, default: '' },
    venue: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['published', 'cancelled'], default: 'published' }
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, eventDate: 1 });
eventSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model('Event', eventSchema);
