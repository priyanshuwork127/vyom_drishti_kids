const mongoose = require('mongoose');

const experimentObservationSchema = new mongoose.Schema(
  {
    whatChanged: { type: String, trim: true, maxlength: 500, default: '' },
    whatHappened: { type: String, trim: true, maxlength: 500, default: '' },
    note: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const experimentLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    definitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExperimentDefinition',
      default: null,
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
    status: {
      type: String,
      enum: ['started', 'completed', 'saved'],
      default: 'completed',
    },
    metrics: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    observations: { type: [experimentObservationSchema], default: [] },
  },
  { timestamps: true }
);

experimentLogSchema.index({ userId: 1, createdAt: -1 });
experimentLogSchema.index({ labName: 1, activityTitle: 1 });
experimentLogSchema.index({ userId: 1, definitionId: 1, createdAt: -1 });

module.exports = mongoose.model('ExperimentLog', experimentLogSchema);

