import express from 'express';
import mongoose from 'mongoose';
import { WishlistItem } from '../models/WishlistItem.js';
import { Product } from '../models/Product.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const entries = await WishlistItem.find({ user: req.user._id })
      .populate('product')
      .sort({ createdAt: -1 })
      .lean();

    const items = entries
      .filter((entry) => entry.product)
      .map((entry) => ({
        ...entry.product,
        isWishlisted: true,
        savedAt: entry.createdAt,
      }));

    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load wishlist', error: err.message });
  }
});

router.post('/toggle', requireAuth, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Valid productId is required' });
    }

    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const existing = await WishlistItem.findOne({
      user: req.user._id,
      product: productId,
    });

    let saved;
    if (existing) {
      await WishlistItem.deleteOne({ _id: existing._id });
      saved = false;
    } else {
      await WishlistItem.create({ user: req.user._id, product: productId });
      saved = true;
    }

    const allSaved = await WishlistItem.find({ user: req.user._id }).select('product').lean();
    res.json({
      saved,
      productId,
      wishlistIds: allSaved.map((item) => item.product.toString()),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle wishlist', error: err.message });
  }
});

export default router;
