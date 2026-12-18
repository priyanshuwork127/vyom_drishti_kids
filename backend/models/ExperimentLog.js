const mongoose = require('mongoose');

const experimentLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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
    activityTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    summary: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    metrics: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

experimentLogSchema.index({ userId: 1, createdAt: -1 });
experimentLogSchema.index({ labName: 1, activityTitle: 1 });

module.exports = mongoose.model('ExperimentLog', experimentLogSchema);

