const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d'
  });
const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  year: user.year
});
// Public registration: always creates a student
exports.register = async (req, res) => {
  const { name, email, password, department, year } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashed,
    department,
    year,
    role: 'student'
  });
  res.status(201).json({
    message: 'User registered successfully',
    token: signToken(user),
    user: userResponse(user)
  });
};
exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  res.json({
    message: 'Login successful',
    token: signToken(user),
    user: userResponse(user)
  });
};

exports.me = async (req, res) => {
  res.json({ user: userResponse(req.user) });
};

// Admin only: create faculty, hod, principal, venueOffice, etc.
exports.createUser = async (req, res) => {
  const { name, email, password, role, department, year } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashed,
    role,
    department,
    year
  });

  res.status(201).json({
    message: 'User created successfully',
    user: userResponse(user)
  });
};