import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Package, Truck } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatRupees } from '../utils/currency';

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800',
  Processing: 'bg-sky-100 text-sky-800',
  Shipped: 'bg-indigo-100 text-indigo-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
};

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/orders/mine')
      .then((res) => setOrders(res.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-slate-500">Loading orders...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your Orders</h1>
          <p className="text-sm text-slate-500">
            Track deliveries and unlock Verified Reviews once an order reaches Delivered.
          </p>
        </div>
        <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
          Shop More
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Package className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 font-medium text-slate-700">You have not placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const currentStepIdx = STEPS.indexOf(order.status);
            return (
              <div key={order._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-mono text-slate-500">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-slate-400">
                      Placed on {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_BADGE[order.status]}`}>
                      {order.status}
                    </span>
                    <span className="text-base font-bold text-slate-900">
                      {formatRupees(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="my-4 grid grid-cols-4 gap-2">
                  {STEPS.map((step, idx) => {
                    const active = idx <= currentStepIdx;
                    const Icon =
                      step === 'Pending'
                        ? Clock
                        : step === 'Processing'
                          ? Package
                          : step === 'Shipped'
                            ? Truck
                            : CheckCircle2;
                    return (
                      <div
                        key={step}
                        className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium ${
                          active ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-50 text-slate-400'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{step}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-11 w-11 rounded-lg bg-white object-cover"
                        />
                        <div>
                          <Link
                            to={`/products/${item.product}`}
                            className="font-semibold text-slate-800 hover:text-indigo-600"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {item.variant} · Qty {item.quantity} · {formatRupees(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/products/${item.product}`}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {order.status === 'Delivered' ? 'Write Verified Review' : 'View Product'}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
