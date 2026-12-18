const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Display name is required'],
      trim: true,
      minlength: 2,
      maxlength: 40,
    },
    email: {
      type: String,
      required: [true, 'Email or username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['kid', 'admin'],
      default: 'kid',
      required: true,
    },
    avatar: {
      type: String,
      default: 'astronaut-blue',
    },
    ageGroup: {
      type: String,
      enum: ['6-8', '9-11', '12-14', 'other'],
      default: '9-11',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);

