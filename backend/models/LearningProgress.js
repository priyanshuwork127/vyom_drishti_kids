const mongoose = require('mongoose');

const learningProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LearningModule',
      required: true,
    },
    lessonId: { type: String, required: true, trim: true, maxlength: 80 },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

learningProgressSchema.index({ userId: 1, moduleId: 1, lessonId: 1 }, { unique: true });
learningProgressSchema.index({ userId: 1, completedAt: -1 });

module.exports = mongoose.model('LearningProgress', learningProgressSchema);
