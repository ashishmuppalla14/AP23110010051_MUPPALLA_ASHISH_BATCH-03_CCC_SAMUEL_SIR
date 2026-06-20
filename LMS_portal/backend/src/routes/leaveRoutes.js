const express = require('express');
const router = express.Router();
const { 
  applyLeave, 
  getLeaveHistory, 
  getPendingLeaves, 
  actionLeave,
  getLeaveStats
} = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/apply', protect, applyLeave);
router.get('/history', protect, getLeaveHistory);
router.get('/pending', protect, authorize('admin'), getPendingLeaves);
router.get('/stats', protect, authorize('admin'), getLeaveStats);
router.put('/:id/action', protect, authorize('admin'), actionLeave);

module.exports = router;
