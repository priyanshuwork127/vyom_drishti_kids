const mongoose = require('mongoose');

const spaceUpdateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 600 },
    coverImage: { type: String, default: '' },
    coverTheme: { type: String, default: 'cyan', maxlength: 40 },
    category: {
      type: String,
      enum: [
        'Space Discoveries',
        'Exoplanets',
        'Missions',
        'Satellites',
        'Telescopes',
        'Astronauts',
        'Universe Facts',
      ],
      required: true,
    },
    author: { type: String, default: 'Vyom Drishti Admin', trim: true, maxlength: 100 },
    publicationDate: { type: String, required: true, maxlength: 10 },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    blocks: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    importantFacts: { type: [String], default: [] },
    relatedIds: { type: [String], default: [] },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

spaceUpdateSchema.index({ status: 1, publicationDate: -1 });
spaceUpdateSchema.index({ title: 1, publicationDate: 1 }, { unique: true });

module.exports = mongoose.model('SpaceUpdate', spaceUpdateSchema);
