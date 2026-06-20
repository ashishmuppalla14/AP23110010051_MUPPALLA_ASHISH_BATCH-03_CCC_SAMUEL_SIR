const User = require('../models/User');
const Leave = require('../models/Leave');

// @desc    Get all employees with optional search & pagination
// @route   GET /api/employees
// @access  Private (Admin only)
const getEmployees = async (req, res, next) => {
  const searchQuery = req.query.search || '';
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 5;
  const skip = (page - 1) * limit;

  try {
    // Search filter
    const filter = {
      role: 'employee'
    };

    if (searchQuery) {
      filter.$or = [
        { name: { $regex: searchQuery, $options: 'i' } },
        { email: { $regex: searchQuery, $options: 'i' } }
      ];
    }

    const total = await User.countDocuments(filter);
    const employees = await User.find(filter)
      .select('-password')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit);

    res.json({
      employees,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee profile and their associated leaves
// @route   DELETE /api/employees/:id
// @access  Private (Admin only)
const deleteEmployee = async (req, res, next) => {
  try {
    const employeeId = req.params.id;

    // Check if the user exists
    const user = await User.findById(employeeId);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Administrator accounts cannot be deleted' });
    }

    // Delete associated leaves
    await Leave.deleteMany({ employeeId });

    // Delete the user
    await User.findByIdAndDelete(employeeId);

    res.json({ message: 'Employee profile and associated leave requests deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  deleteEmployee
};
