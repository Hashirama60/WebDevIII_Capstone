import express from 'express';
import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

const recomputeProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$product',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAvg = stats.length ? Number(stats[0].avg.toFixed(1)) : 0;
  const ratingCount = stats.length ? stats[0].count : 0;
  await Product.findByIdAndUpdate(productId, { ratingAvg, ratingCount });
  return { ratingAvg, ratingCount };
};

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { id: productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const reviews = await Review.find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .lean();

    let canReview = false;
    let hasReviewed = false;
    if (req.user) {
      const [deliveredOrder, existingReview] = await Promise.all([
        Order.exists({
          user: req.user._id,
          status: 'Delivered',
          'items.product': productId,
        }),
        Review.exists({ user: req.user._id, product: productId }),
      ]);
      hasReviewed = Boolean(existingReview);
      canReview = Boolean(deliveredOrder) && !hasReviewed;
    }

    res.json({ reviews, canReview, hasReviewed });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load reviews', error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { id: productId } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5.' });
    }
    if (!comment?.trim()) {
      return res.status(400).json({ message: 'Please enter a review comment.' });
    }

    // Verified buyer gate: user must have at least one Delivered order containing this product.
    const hasDeliveredOrder = await Order.exists({
      user: req.user._id,
      status: 'Delivered',
      'items.product': productId,
    });
    if (!hasDeliveredOrder) {
      return res.status(403).json({
        message: 'Verified purchase required: only users with a Delivered order for this item can post a review.',
      });
    }

    const alreadyReviewed = await Review.exists({
      user: req.user._id,
      product: productId,
    });
    if (alreadyReviewed) {
      return res.status(409).json({
        message: 'You have already submitted a verified review for this product.',
      });
    }

    const created = await Review.create({
      user: req.user._id,
      product: productId,
      rating: numericRating,
      comment: comment.trim(),
      verifiedPurchase: true,
    });

    const populated = await Review.findById(created._id).populate('user', 'name').lean();
    const ratingSummary = await recomputeProductRating(productId);

    res.status(201).json({
      review: populated,
      ratingSummary,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You have already reviewed this product.' });
    }
    res.status(500).json({ message: 'Failed to submit review', error: err.message });
  }
});

export default router;
