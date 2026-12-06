import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, ShoppingBag, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatRupees } from '../utils/currency';

export default function CartPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    campusOrStreet: '',
    city: 'University Park',
    postalCode: '16802',
  });
  const [error, setError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  const normalizedPromo = appliedPromo.trim().toUpperCase();
  let discount = 0;
  if (normalizedPromo === 'STUDENT10') discount = subtotal * 0.1;
  else if (normalizedPromo === 'CAMPUS20' && subtotal >= 1500) discount = subtotal * 0.2;
  const total = Math.max(0, subtotal - discount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setError('');
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setAppliedPromo('');
      return;
    }
    if (code !== 'STUDENT10' && code !== 'CAMPUS20') {
      setError('Try promo code STUDENT10 (10% off) or CAMPUS20 (20% off ₹1,500+).');
      return;
    }
    if (code === 'CAMPUS20' && subtotal < 1500) {
      setError('CAMPUS20 requires a subtotal of at least ₹1,500.');
      return;
    }
    setAppliedPromo(code);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    setPlacingOrder(true);
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: {
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            variant: item.variant,
          })),
          shippingAddress: address,
          promoCode: appliedPromo,
        },
      });
      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Your Cart is Empty</h1>
        <p className="mt-2 text-sm text-slate-500">Add campus apparel or tech gear to get started.</p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Shopping Cart &amp; Checkout</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-20 w-24 rounded-xl bg-slate-100 object-cover"
              />
              <div className="flex-1">
                <Link
                  to={`/products/${item.productId}`}
                  className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-slate-500">Option: {item.variant}</p>
                <p className="mt-1 text-sm font-bold text-slate-900">{formatRupees(item.price)}</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.variant, item.quantity - 1)}
                    className="px-2.5 py-1 text-sm font-bold text-slate-600"
                  >
                    -
                  </button>
                  <span className="px-2.5 text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.variant, item.quantity + 1)}
                    className="px-2.5 py-1 text-sm font-bold text-slate-600"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId, item.variant)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <form onSubmit={handleApplyPromo} className="mt-4 flex gap-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="Promo (STUDENT10)"
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Apply
            </button>
          </form>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatRupees(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount ({appliedPromo})</span>
                <span>-{formatRupees(discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>{formatRupees(total)}</span>
            </div>
          </div>

          <form onSubmit={handleCheckout} className="mt-6 space-y-3 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-bold text-slate-900">Shipping Details</h3>
            <input
              required
              type="text"
              placeholder="Full Name"
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <input
              required
              type="text"
              placeholder="Dorm / Street Address"
              value={address.campusOrStreet}
              onChange={(e) => setAddress({ ...address, campusOrStreet: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="text"
                placeholder="City"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <input
                required
                type="text"
                placeholder="Postal Code"
                value={address.postalCode}
                onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {error && <p className="text-xs text-rose-600">{error}</p>}

            <button
              type="submit"
              disabled={placingOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" />
              {placingOrder ? 'Processing Test Payment...' : user ? 'Place Order (Test Mode)' : 'Sign In to Checkout'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
