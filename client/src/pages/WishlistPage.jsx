import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatRupees } from '../utils/currency';

export default function WishlistPage() {
  const { user } = useAuth();
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Heart className="mx-auto h-10 w-10 text-rose-400" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Your Saved Items</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to save your favorite campus merch and access it across devices.
        </p>
        <Link
          to="/login"
          className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const handleMoveToCart = async (product) => {
    addToCart(product, product.variants?.[0], 1);
    await toggleWishlist(product);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Items (Wishlist)</h1>
          <p className="text-sm text-slate-500">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved for later
          </p>
        </div>
        <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
          Continue Shopping
        </Link>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Heart className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-base font-medium text-slate-700">No saved items yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Tap the heart icon on any product card to save it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistItems.map((product) => (
            <div
              key={product._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <Link to={`/products/${product._id}`} className="bg-neutral-100 p-2">
                <img src={product.imageUrl} alt={product.name} className="h-48 w-full object-contain" />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link
                  to={`/products/${product._id}`}
                  className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-lg font-bold text-slate-900">{formatRupees(product.price)}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </p>

                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    disabled={product.stock === 0}
                    onClick={() => handleMoveToCart(product)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    title="Remove from wishlist"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
