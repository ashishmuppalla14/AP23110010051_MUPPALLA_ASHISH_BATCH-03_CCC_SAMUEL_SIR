const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Leave = require('../models/Leave');

// Load environment variables
dotenv.config({ path: './.env' });

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected for seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Leave.deleteMany();
    console.log('Existing database records cleared.');

    // Seed Users (Pre-save hook will hash passwords automatically)
    const admin = await User.create({
      name: 'Admin Admin',
      email: 'admin@lms.com',
      password: 'admin123',
      role: 'admin'
    });

    const alice = await User.create({
      name: 'Alice Smith',
      email: 'alice@lms.com',
      password: 'alice123',
      role: 'employee',
      leaveBalances: { casual: 12, medical: 8, paid: 15 }
    });

    const bob = await User.create({
      name: 'Bob Johnson',
      email: 'bob@lms.com',
      password: 'bob123',
      role: 'employee',
      leaveBalances: { casual: 10, medical: 8, paid: 15 } // Deducted 2 days casual already
    });

    const charlie = await User.create({
      name: 'Charlie Brown',
      email: 'charlie@lms.com',
      password: 'charlie123',
      role: 'employee',
      leaveBalances: { casual: 12, medical: 8, paid: 15 }
    });

    const diana = await User.create({
      name: 'Diana Prince',
      email: 'diana@lms.com',
      password: 'diana123',
      role: 'employee',
      leaveBalances: { casual: 12, medical: 8, paid: 15 }
    });

    console.log('Employees and Admin accounts created.');

    // Seed Sample Leave Requests
    // 1. Alice has a pending medical leave request
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 5);
    const nextWeekEnd = new Date(nextWeek);
    nextWeekEnd.setDate(nextWeekEnd.getDate() + 2);

    await Leave.create({
      employeeId: alice._id,
      leaveType: 'medical',
      startDate: nextWeek,
      endDate: nextWeekEnd,
      reason: 'Scheduled dental treatment and recovery',
      status: 'pending'
    });

    // 2. Bob had a casual leave approved (duration 2 days)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 10);
    const lastWeekEnd = new Date(lastWeek);
    lastWeekEnd.setDate(lastWeekEnd.getDate() + 1);

    await Leave.create({
      employeeId: bob._id,
      leaveType: 'casual',
      startDate: lastWeek,
      endDate: lastWeekEnd,
      reason: 'Family visit during weekend',
      status: 'approved',
      remarks: 'Approved. Arrange backup coverage.'
    });

    // 3. Charlie had a paid leave rejected
    await Leave.create({
      employeeId: charlie._id,
      leaveType: 'paid',
      startDate: new Date(),
      endDate: new Date(),
      reason: 'Personal shopping holiday',
      status: 'rejected',
      remarks: 'Rejected. Urgent project delivery scheduled for today.'
    });

    console.log('Sample leave history records seeded.');
    console.log('Database seeding process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exit(1);
  }
};

seedData();
