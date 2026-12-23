const express = require('express');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const {
  getTasks,
  getAssignableVolunteers,
  createTask,
  updateTaskStatus
} = require('../controllers/taskController');

const router = express.Router();

router.get('/', auth, authorize('coordinator', 'volunteer'), getTasks);
router.get('/volunteers', auth, authorize('coordinator'), getAssignableVolunteers);
router.post('/', auth, authorize('coordinator'), createTask);
router.patch('/:id/status', auth, authorize('volunteer'), updateTaskStatus);

module.exports = router;
