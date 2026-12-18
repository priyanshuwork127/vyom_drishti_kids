const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: [
        'New planet or space topic',
        'New experiment',
        'New game or activity',
        'Website improvement',
        'Report a problem',
        'General suggestion',
      ],
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Feedback title is required'],
      trim: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: [true, 'Feedback message is required'],
      trim: true,
      maxlength: 1500,
    },
    satisfactionRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'planned', 'implemented', 'declined'],
      default: 'pending',
    },
    internalNotes: {
      type: String,
      default: '',
      maxlength: 1000,
    },
    adminResponse: {
      type: String,
      default: '',
      maxlength: 1000,
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

feedbackSchema.index({ userId: 1, createdAt: -1 });
feedbackSchema.index({ status: 1, category: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);

