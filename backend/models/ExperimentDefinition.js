const mongoose = require('mongoose');

const experimentDefinitionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    categoryId: {
      type: String,
      enum: [
        'planet-experiments',
        'satellite-experiments',
        'rocket-experiments',
        'solar-system-experiments',
      ],
      required: true,
    },
    workspaceType: {
      type: String,
      enum: [
        'planet-gravity',
        'planet-orbit',
        'planet-build',
        'satellite-altitude',
        'satellite-design',
        'rocket-launch',
        'rocket-stages',
        'solar-system',
      ],
      required: true,
    },
    shortDescription: { type: String, required: true, trim: true, maxlength: 600 },
    objective: { type: String, required: true, trim: true, maxlength: 1200 },
    instructions: {
      type: [String],
      required: true,
      validate: [(steps) => steps.length > 0, 'At least one instruction is required.'],
    },
    difficulty: { type: String, enum: ['Beginner', 'Explorer', 'Scientist'], default: 'Beginner' },
    estimatedDuration: { type: String, default: '8 min', maxlength: 40 },
    featured: { type: Boolean, default: false },
    popularScore: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    coverImageUrl: { type: String, default: '' },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

experimentDefinitionSchema.index({ status: 1, categoryId: 1, createdAt: -1 });
experimentDefinitionSchema.index({ title: 1, categoryId: 1 }, { unique: true });

module.exports = mongoose.model('ExperimentDefinition', experimentDefinitionSchema);
