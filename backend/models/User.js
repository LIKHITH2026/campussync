const mongoose = require('mongoose');
const { ROLES } = require('../utils/roles');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'student' },
    department: { type: String, trim: true },
    year: { type: Number, min: 1, max: 4 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);