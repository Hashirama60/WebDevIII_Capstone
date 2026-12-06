import express from 'express';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', async (_req, res) => {
  try {
    const [orders, lowStockProducts, totalProducts, totalUsers] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).populate('user', 'name email').lean(),
      Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).lean(),
      Product.countDocuments(),
      User.countDocuments({ role: 'USER' }),
    ]);

    const totalRevenue = Number(
      orders.reduce((sum, order) => sum + order.totalAmount, 0).toFixed(2)
    );
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

    res.json({
      metrics: {
        totalRevenue,
        totalOrders: orders.length,
        pendingOrders,
        totalProducts,
        totalUsers,
      },
      lowStockProducts,
      recentOrders: orders.slice(0, 10),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load admin overview', error: err.message });
  }
});

router.get('/orders', async (_req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load all orders', error: err.message });
  }
});

router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update order status', error: err.message });
  }
});

export default router;
