const Leave = require('../models/Leave');
const User = require('../models/User');

// Helper to calculate days duration between start and end dates inclusive
const calculateDays = (start, end) => {
  const sDate = new Date(start);
  const eDate = new Date(end);
  const diffTime = eDate - sDate;
  if (diffTime < 0) return 0;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
};

// @desc    Apply for leave
// @route   POST /api/leaves/apply
// @access  Private (Employee only)
const applyLeave = async (req, res, next) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  try {
    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const requestedDays = calculateDays(startDate, endDate);
    if (requestedDays <= 0) {
      return res.status(400).json({ message: 'End date must be on or after start date' });
    }

    // Refresh user details from DB to get fresh balance
    const employee = await User.findById(req.user._id);
    const balance = employee.leaveBalances[leaveType];

    if (requestedDays > balance) {
      return res.status(400).json({ 
        message: `Insufficient leave balance. Requested: ${requestedDays} days, Available: ${balance} days` 
      });
    }

    const leave = await Leave.create({
      employeeId: req.user._id,
      leaveType,
      startDate,
      endDate,
      reason
    });

    res.status(201).json({
      message: 'Leave application submitted successfully',
      leave,
      userBalances: employee.leaveBalances
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leave history
// @route   GET /api/leaves/history
// @access  Private (Employee only)
const getLeaveHistory = async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 5;
  const skip = (page - 1) * limit;

  try {
    const total = await Leave.countDocuments({ employeeId: req.user._id });
    const leaves = await Leave.find({ employeeId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      leaves,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending leaves
// @route   GET /api/leaves/pending
// @access  Private (Admin only)
const getPendingLeaves = async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 5;
  const skip = (page - 1) * limit;

  try {
    const total = await Leave.countDocuments({ status: 'pending' });
    const leaves = await Leave.find({ status: 'pending' })
      .populate('employeeId', 'name email')
      .sort({ createdAt: 1 }) // oldest pending request first
      .skip(skip)
      .limit(limit);

    res.json({
      leaves,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Action leave (Approve/Reject)
// @route   PUT /api/leaves/:id/action
// @access  Private (Admin only)
const actionLeave = async (req, res, next) => {
  const { action, remarks } = req.body;
  const leaveId = req.params.id;

  try {
    if (!action || !['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Action must be approve or reject' });
    }

    const leave = await Leave.findById(leaveId);

    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: `Leave request has already been ${leave.status}` });
    }

    // Refresh employee record
    const employee = await User.findById(leave.employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee associated with this leave not found' });
    }

    const duration = calculateDays(leave.startDate, leave.endDate);

    if (action === 'approve') {
      const balance = employee.leaveBalances[leave.leaveType];

      if (duration > balance) {
        return res.status(400).json({ 
          message: `Cannot approve. Employee balance (${balance} days) is less than leave duration (${duration} days)` 
        });
      }

      // Deduct balance
      employee.leaveBalances[leave.leaveType] -= duration;
      await employee.save();

      leave.status = 'approved';
    } else {
      leave.status = 'rejected';
    }

    leave.remarks = remarks || '';
    await leave.save();

    res.json({
      message: `Leave request has been ${leave.status}`,
      leave
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get overall leave statistics
// @route   GET /api/leaves/stats
// @access  Private (Admin only)
const getLeaveStats = async (req, res, next) => {
  try {
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const pendingCount = await Leave.countDocuments({ status: 'pending' });
    const approvedCount = await Leave.countDocuments({ status: 'approved' });
    const rejectedCount = await Leave.countDocuments({ status: 'rejected' });
    
    // Fetch 5 most recent leaves (all statuses) with populated employee info
    const recentLeaves = await Leave.find()
      .populate('employeeId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalEmployees,
      pendingCount,
      approvedCount,
      rejectedCount,
      recentLeaves
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyLeave,
  getLeaveHistory,
  getPendingLeaves,
  actionLeave,
  getLeaveStats
};
