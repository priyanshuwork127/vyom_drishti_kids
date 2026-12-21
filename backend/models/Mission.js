const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Mission title is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Mission description is required'],
      trim: true,
      maxlength: 600,
    },
    labName: {
      type: String,
      enum: [
        'Planet Lab',
        'Satellite Lab',
        'Solar System Playground',
        'Rocket Builder',
        'Space Knowledge Centre',
      ],
      required: true,
    },
    difficultyLevel: {
      type: String,
      enum: ['Easy', 'Medium', 'Explorer Pro'],
      default: 'Easy',
    },
    totalSteps: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
      default: 3,
    },
    pointsReward: {
      type: Number,
      min: 0,
      max: 10000,
      default: 0,
      validate: Number.isInteger,
    },
    rewardBadgeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Badge',
      default: null,
    },
    isAssignedToAllKids: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

missionSchema.index({ isActive: 1, labName: 1 });

module.exports = mongoose.model('Mission', missionSchema);

