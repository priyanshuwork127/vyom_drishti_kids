const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    missionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mission',
      required: true,
    },
    completedSteps: {
      type: Number,
      default: 0,
      min: 0,
    },
    pointsAwarded: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedActivityIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId }],
      default: [],
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    earnedBadgeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Badge',
      default: null,
    },
  },
  { timestamps: true }
);

userProgressSchema.index({ userId: 1, missionId: 1 }, { unique: true });
userProgressSchema.index(
  { userId: 1, earnedBadgeId: 1 },
  {
    unique: true,
    partialFilterExpression: { earnedBadgeId: { $type: 'objectId' } },
  }
);

module.exports = mongoose.model('UserProgress', userProgressSchema);

