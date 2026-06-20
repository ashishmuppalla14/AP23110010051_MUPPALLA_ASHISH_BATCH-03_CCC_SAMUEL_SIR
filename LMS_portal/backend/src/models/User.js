const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide employee name']
  },
  email: {
    type: String,
    required: [true, 'Please provide employee email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email address'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide account password'],
    minlength: 6
  },
  role: {
    type: String,
    enum: ['employee', 'admin'],
    default: 'employee'
  },
  leaveBalances: {
    casual: {
      type: Number,
      default: 12
    },
    medical: {
      type: Number,
      default: 8
    },
    paid: {
      type: Number,
      default: 15
    }
  }
}, {
  timestamps: true
});

// Middleware to hash passwords before saving
UserSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Helper method to compare passwords
UserSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
