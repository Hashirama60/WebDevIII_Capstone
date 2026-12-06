import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, IndianRupee, PackageCheck, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatRupees } from '../utils/currency';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState('');

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Apparel',
    stock: '10',
    variants: 'S, M, L',
    imageUrl: '/products/hoodie.jpg',
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, ordersRes, productsRes] = await Promise.all([
        apiRequest('/admin/overview'),
        apiRequest('/admin/orders'),
        apiRequest('/products?limit=50'),
      ]);
      setOverview(overviewRes);
      setOrders(ordersRes.orders);
      setProducts(productsRes.products);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleStatusChange = async (orderId, status) => {
    await apiRequest(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
    });
    await loadDashboard();
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await apiRequest('/products', {
        method: 'POST',
        body: {
          ...newProduct,
          price: Number(newProduct.price),
          stock: Number(newProduct.stock),
        },
      });
      setNewProduct({
        name: '',
        description: '',
        price: '',
        category: 'Apparel',
        stock: '10',
        variants: 'S, M, L',
        imageUrl: '/products/hoodie.jpg',
      });
      await loadDashboard();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDeleteProduct = async (productId) => {
    await apiRequest(`/products/${productId}`, { method: 'DELETE' });
    await loadDashboard();
  };

  if (loading || !overview) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-center text-slate-500">Loading admin dashboard...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">
          Manage inventory, fulfill orders (marking an order Delivered unlocks Verified Reviews), and track store metrics.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Revenue</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatRupees(overview.metrics.totalRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{overview.metrics.totalOrders}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Pending Orders</span>
            <PackageCheck className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{overview.metrics.pendingOrders}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Low Stock (&le;5)</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {overview.lowStockProducts.length}
          </p>
        </div>
      </div>

      {/* Order Management */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Order Fulfillment</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Order</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Items</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                    #{order._id.slice(-8).toUpperCase()}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-900">{order.user?.name || 'Customer'}</div>
                    <div className="text-xs text-slate-400">{order.user?.email}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    {order.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-slate-900">
                    {formatRupees(order.totalAmount)}
                  </td>
                  <td className="py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Product Creation & Catalog */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleCreateProduct}
          className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Plus className="h-5 w-5 text-indigo-600" />
            Add Product
          </h2>
          <input
            required
            placeholder="Product Name"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <textarea
            required
            rows={2}
            placeholder="Description"
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="Price (₹)"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <input
              required
              type="number"
              min="0"
              placeholder="Stock"
              value={newProduct.stock}
              onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            <option value="Apparel">Apparel</option>
            <option value="Accessories">Accessories</option>
            <option value="Stationery">Stationery</option>
            <option value="Tech">Tech</option>
          </select>
          <input
            placeholder="Variants (comma separated)"
            value={newProduct.variants}
            onChange={(e) => setNewProduct({ ...newProduct, variants: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            required
            placeholder="Image URL"
            value={newProduct.imageUrl}
            onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          {formError && <p className="text-xs text-rose-600">{formError}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create Product
          </button>
        </form>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Inventory ({products.length})</h2>
          <div className="space-y-2.5">
            {products.map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <img src={p.imageUrl} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.category} · {formatRupees(p.price)} · Stock: {p.stock}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(p._id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
