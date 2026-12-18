const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Badge title is required'],
      trim: true,
      maxlength: 60,
    },
    subtitle: {
      type: String,
      required: [true, 'Badge subtitle is required'],
      trim: true,
      maxlength: 160,
    },
    iconType: {
      type: String,
      enum: ['planet', 'satellite', 'flask', 'star', 'rocket'],
      default: 'star',
    },
    theme: {
      type: String,
      enum: ['amber', 'blue', 'coral', 'purple', 'cyan'],
      default: 'amber',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Badge', badgeSchema);

