const mongoose = require('mongoose');

const spaceContentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    category: {
      type: String,
      enum: [
        'Planets',
        'Stars',
        'Galaxies',
        'Satellites',
        'Rockets',
        'Astronauts',
        'Space Missions',
        'Space Facts',
      ],
      required: true,
    },
    difficultyLevel: {
      type: String,
      enum: ['Beginner (6-8)', 'Explorer (9-11)', 'Cadet (12+)'],
      default: 'Explorer (9-11)',
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    imageMeta: {
      filename: { type: String, default: '' },
      mimetype: { type: String, default: '' },
      size: { type: Number, default: 0 },
    },
    factHighlight: {
      type: String,
      default: '',
      trim: true,
      maxlength: 400,
    },
    quizQuestion: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    quizOptions: {
      type: [String],
      default: [],
    },
    quizAnswerIndex: {
      type: Number,
      default: 0,
      min: 0,
      max: 3,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

spaceContentSchema.index({ isPublished: 1, category: 1, createdAt: -1 });

module.exports = mongoose.model('SpaceContent', spaceContentSchema);

