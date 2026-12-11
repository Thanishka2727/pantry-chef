const mongoose = require('mongoose');

const savedRecipeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    ingredients: {
      type: [String],
      validate: {
        validator: (ingredients) => ingredients.length >= 1,
        message: 'At least one ingredient is required',
      },
    },
    steps: {
      type: [String],
      validate: {
        validator: (steps) => steps.length >= 1,
        message: 'At least one step is required',
      },
    },
    timeMinutes: {
      type: Number,
      validate: {
        validator: (value) => value > 0,
        message: 'Time must be greater than 0',
      },
    },
    source: {
      type: String,
      enum: ['ai', 'manual'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

module.exports = mongoose.model('SavedRecipe', savedRecipeSchema);
