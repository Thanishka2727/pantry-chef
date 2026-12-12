const mongoose = require('mongoose');

const pantryItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      validate: {
        validator: (value) => value > 0,
        message: 'Quantity must be greater than 0',
      },
    },
    unit: {
      type: String,
      enum: ['g', 'kg', 'ml', 'litre', 'pcs'],
    },
    category: {
      type: String,
      enum: ['vegetables', 'fruits', 'dairy', 'grains', 'spices', 'other'],
      default: 'other',
    },
    expiryDate: {
      type: Date,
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

module.exports = mongoose.model('PantryItem', pantryItemSchema);
