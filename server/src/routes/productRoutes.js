import express from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { WishlistItem } from '../models/WishlistItem.js';
import { Order } from '../models/Order.js';
import { Review } from '../models/Review.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const SORT_MAP = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
};

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { search = '', category = '', sort = 'newest', page = 1, limit = 12 } = req.query;
    const query = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }
    if (category && category !== 'All') {
      query.category = category;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const sortSpec = SORT_MAP[sort] || SORT_MAP.newest;

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sortSpec)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query),
    ]);

    let wishlistedSet = new Set();
    if (req.user) {
      const saved = await WishlistItem.find({ user: req.user._id }).select('product').lean();
      wishlistedSet = new Set(saved.map((item) => item.product.toString()));
    }

    const enriched = products.map((product) => ({
      ...product,
      isWishlisted: wishlistedSet.has(product._id.toString()),
    }));

    res.json({
      products: enriched,
      pagination: {
        total,
        page: pageNum,
        pages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load products', error: err.message });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = await Product.findById(id).lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const reviews = await Review.find({ product: id })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .lean();

    let isWishlisted = false;
    let canReview = false;
    let hasReviewed = false;

    if (req.user) {
      const [wishlistEntry, deliveredOrder, existingReview] = await Promise.all([
        WishlistItem.exists({ user: req.user._id, product: id }),
        Order.exists({
          user: req.user._id,
          status: 'Delivered',
          'items.product': id,
        }),
        Review.exists({ user: req.user._id, product: id }),
      ]);
      isWishlisted = Boolean(wishlistEntry);
      hasReviewed = Boolean(existingReview);
      canReview = Boolean(deliveredOrder) && !hasReviewed;
    }

    res.json({
      product: { ...product, isWishlisted },
      reviews,
      reviewEligibility: {
        canReview,
        hasReviewed,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load product details', error: err.message });
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, category, stock, variants, imageUrl } = req.body;
    if (!name?.trim() || !description?.trim() || price == null || !category || !imageUrl?.trim()) {
      return res.status(400).json({ message: 'Missing required product fields.' });
    }

    const parsedVariants = Array.isArray(variants)
      ? variants.map((v) => String(v).trim()).filter(Boolean)
      : String(variants || 'Standard')
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean);

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      stock: Number(stock ?? 0),
      variants: parsedVariants.length ? parsedVariants : ['Standard'],
      imageUrl: imageUrl.trim(),
    });

    res.status(201).json({ product });
  } catch (err) {
    res.status(400).json({ message: 'Could not create product', error: err.message });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, stock, variants, imageUrl } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description.trim();
    if (price !== undefined) updates.price = Number(price);
    if (category !== undefined) updates.category = category;
    if (stock !== undefined) updates.stock = Number(stock);
    if (imageUrl !== undefined) updates.imageUrl = imageUrl.trim();
    if (variants !== undefined) {
      const parsed = Array.isArray(variants)
        ? variants.map((v) => String(v).trim()).filter(Boolean)
        : String(variants)
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean);
      updates.variants = parsed.length ? parsed : ['Standard'];
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (err) {
    res.status(400).json({ message: 'Could not update product', error: err.message });
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await Promise.all([
      WishlistItem.deleteMany({ product: product._id }),
      Review.deleteMany({ product: product._id }),
    ]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete product', error: err.message });
  }
});

export default router;
