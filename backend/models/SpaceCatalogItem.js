const mongoose = require('mongoose');

const spaceCatalogItemSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: [
        'planet',
        'satellite',
        'rocket-body',
        'rocket-engine',
        'rocket-fuel',
        'rocket-preset',
        'rocket-color',
      ],
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 80,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 3000 },
    configuration: { type: mongoose.Schema.Types.Mixed, required: true },
    isActive: { type: Boolean, default: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

spaceCatalogItemSchema.index({ kind: 1, slug: 1 }, { unique: true });
spaceCatalogItemSchema.index({ kind: 1, isActive: 1, name: 1 });

module.exports = mongoose.model('SpaceCatalogItem', spaceCatalogItemSchema);
