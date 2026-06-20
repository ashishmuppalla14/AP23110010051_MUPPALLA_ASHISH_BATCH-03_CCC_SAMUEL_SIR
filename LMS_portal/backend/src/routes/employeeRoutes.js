const express = require('express');
const router = express.Router();
const { getEmployees, deleteEmployee } = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, authorize('admin'), getEmployees);
router.delete('/:id', protect, authorize('admin'), deleteEmployee);

module.exports = router;
