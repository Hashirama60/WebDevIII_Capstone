import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatRupees } from '../utils/currency';
import RatingStars from './RatingStars';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const isSaved = wishlistIds.has(product._id) || Boolean(product.isWishlisted);

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleWishlist(product);
    } catch (err) {
      if (err.message === 'AUTH_REQUIRED') {
        navigate('/login');
      }
    }
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={handleToggleWishlist}
        aria-label={isSaved ? 'Remove from saved items' : 'Save item to wishlist'}
        className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition ${
          isSaved
            ? 'border-rose-200 bg-rose-50 text-rose-600'
            : 'border-slate-200 bg-white/90 text-slate-500 hover:text-rose-500'
        }`}
      >
        <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
      </button>

      <Link to={`/products/${product._id}`} className="block bg-neutral-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-56 w-full object-contain p-2 transition duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
            {product.category}
          </span>
          <span
            className={`text-xs font-medium ${
              product.stock > 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <Link
          to={`/products/${product._id}`}
          className="mt-1 line-clamp-1 text-base font-semibold text-slate-900 hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{product.description}</p>

        <div className="mt-2.5">
          <RatingStars rating={product.ratingAvg || 0} count={product.ratingCount || 0} />
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-slate-900">{formatRupees(product.price)}</span>
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => addToCart(product, product.variants?.[0], 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
