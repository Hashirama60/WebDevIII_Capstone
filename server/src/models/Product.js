import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      enum: ['Apparel', 'Accessories', 'Stationery', 'Tech'],
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    variants: {
      type: [String],
      default: ['Standard'],
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    ratingAvg: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);
