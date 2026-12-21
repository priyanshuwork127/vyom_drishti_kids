const mongoose = require('mongoose');

const lessonSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true, maxlength: 160, default: '' },
    paragraphs: { type: [String], default: [] },
  },
  { _id: false }
);

const scientificTermSchema = new mongoose.Schema(
  {
    term: { type: String, trim: true, maxlength: 100, required: true },
    meaning: { type: String, trim: true, maxlength: 600, required: true },
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 80 },
    order: { type: Number, min: 1, max: 100, required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    durationMinutes: { type: Number, min: 1, max: 180, default: 6 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    introduction: { type: String, required: true, trim: true, maxlength: 3000 },
    sections: { type: [lessonSectionSchema], default: [] },
    imageUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    importantFacts: { type: [String], default: [] },
    scientificTerms: { type: [scientificTermSchema], default: [] },
    learningObjectives: { type: [String], default: [] },
  },
  { _id: false }
);

const learningModuleSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['Planet School', 'Satellite School', 'Rocket School', 'Universe Explorer'],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    coverTheme: { type: String, default: 'amber', maxlength: 40 },
    coverImage: { type: String, default: '' },
    difficultyLevel: {
      type: String,
      enum: ['Beginner (6-8)', 'Explorer (9-11)', 'Cadet (12+)'],
      default: 'Beginner (6-8)',
    },
    estimatedDuration: { type: String, default: '15 mins', maxlength: 40 },
    learningObjectives: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    lessons: { type: [lessonSchema], default: [] },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

learningModuleSchema.index({ status: 1, category: 1, createdAt: -1 });
learningModuleSchema.index({ title: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('LearningModule', learningModuleSchema);
