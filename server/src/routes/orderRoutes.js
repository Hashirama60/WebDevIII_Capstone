import express from 'express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const PROMO_CODES = {
  STUDENT10: { discountRate: 0.1, minSubtotal: 0 },
  CAMPUS20: { discountRate: 0.2, minSubtotal: 1500 },
};

router.post('/', requireAuth, async (req, res) => {
  try {
    const { items, shippingAddress, promoCode = '' } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }
    if (
      !shippingAddress?.fullName?.trim() ||
      !shippingAddress?.campusOrStreet?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.postalCode?.trim()
    ) {
      return res.status(400).json({ message: 'Complete shipping address is required.' });
    }

    const productIds = items.map((item) => item.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = productMap.get(String(item.productId));
      const qty = Number(item.quantity);
      if (!product || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Invalid product or quantity in cart.' });
      }
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
        });
      }

      subtotal += product.price * qty;
      orderItems.push({
        product: product._id,
        name: product.name,
        variant: item.variant || product.variants[0] || 'Standard',
        quantity: qty,
        unitPrice: product.price,
        imageUrl: product.imageUrl,
      });
    }

    const normalizedPromo = String(promoCode || '').trim().toUpperCase();
    let discountAmount = 0;
    if (normalizedPromo) {
      const promoRule = PROMO_CODES[normalizedPromo];
      if (!promoRule) {
        return res.status(400).json({ message: `Invalid promo code: ${normalizedPromo}` });
      }
      if (subtotal < promoRule.minSubtotal) {
        return res.status(400).json({
          message: `${normalizedPromo} requires a minimum subtotal of ₹${promoRule.minSubtotal}.`,
        });
      }
      discountAmount = Number((subtotal * promoRule.discountRate).toFixed(2));
    }

    const totalAmount = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

    // Decrement product inventory
    await Promise.all(
      orderItems.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
      )
    );

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        campusOrStreet: shippingAddress.campusOrStreet.trim(),
        city: shippingAddress.city.trim(),
        postalCode: shippingAddress.postalCode.trim(),
      },
      promoCode: normalizedPromo,
      discountAmount,
      totalAmount,
      status: 'Pending',
    });

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to place order', error: err.message });
  }
});

router.get('/mine', requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
});

export default router;
