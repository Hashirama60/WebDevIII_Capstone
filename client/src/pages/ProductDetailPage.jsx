import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Heart, Lock, ShoppingCart, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatRupees } from '../utils/currency';
import RatingStars from '../components/RatingStars';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [eligibility, setEligibility] = useState({ canReview: false, hasReviewed: false });
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedBanner, setAddedBanner] = useState(false);

  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/products/${id}`);
      setProduct(data.product);
      setReviews(data.reviews);
      setEligibility(data.reviewEligibility);
      setSelectedVariant((prev) => prev || data.product.variants?.[0] || 'Standard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleToggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product);
  };

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 2000);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      await apiRequest(`/products/${id}/reviews`, {
        method: 'POST',
        body: { rating: ratingInput, comment: commentInput },
      });
      setCommentInput('');
      await loadProduct();
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-center text-slate-500">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-base font-medium text-rose-600">{error || 'Product not found'}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline">
          Back to catalog
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.has(product._id) || Boolean(product.isWishlisted);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 md:p-8">
        <div className="overflow-hidden rounded-2xl bg-neutral-100 p-4">
          <img src={product.imageUrl} alt={product.name} className="h-96 w-full object-contain" />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.category}
            </span>
            <span className={`text-xs font-semibold ${product.stock > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{product.name}</h1>

          <div className="mt-2">
            <RatingStars rating={product.ratingAvg || 0} count={product.ratingCount || 0} size="lg" />
          </div>

          <p className="mt-4 text-3xl font-bold text-slate-900">{formatRupees(product.price)}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-6">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Select Option
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                    selectedVariant === variant
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                -
              </button>
              <span className="px-3 text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                className="px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock === 0}
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <ShoppingCart className="h-4 w-4" />
              {addedBanner ? 'Added to Cart!' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                isSaved
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 text-slate-700 hover:border-rose-200 hover:text-rose-600'
              }`}
            >
              <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* Verified Reviews Section */}
      <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Verified Buyer Reviews</h2>
            <p className="text-xs text-slate-500">
              Only customers with a Delivered order for this item can post a review.
            </p>
          </div>
          <RatingStars rating={product.ratingAvg || 0} count={product.ratingCount || 0} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            {!user ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                <div className="mb-2 flex items-center gap-2 font-semibold text-slate-800">
                  <Lock className="h-4 w-4 text-slate-500" />
                  Sign in to review
                </div>
                <p className="text-xs leading-relaxed">
                  Verified reviews are unlocked once your order for this product is marked as Delivered.
                </p>
                <Link
                  to="/login"
                  className="mt-3 inline-block rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Sign In
                </Link>
              </div>
            ) : eligibility.hasReviewed ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-xs text-emerald-800">
                <p className="font-semibold">Thank you for your verified review!</p>
                <p className="mt-1">You have already reviewed this product.</p>
              </div>
            ) : !eligibility.canReview ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
                  <Lock className="h-4 w-4" />
                  Verified Purchase Required
                </div>
                <p className="leading-relaxed">
                  You can post a review only after an order containing this product has a{' '}
                  <span className="font-semibold">Delivered</span> status.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
                <h3 className="text-sm font-bold text-slate-900">Write a Verified Review</h3>
                <div className="mt-3">
                  <label className="text-xs font-medium text-slate-600">Rating</label>
                  <div className="mt-1 flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        className="p-0.5"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= ratingInput ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <label className="text-xs font-medium text-slate-600">Your Review</label>
                  <textarea
                    required
                    rows={3}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Share quality, fit, or campus usability..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                {reviewError && <p className="mt-2 text-xs text-rose-600">{reviewError}</p>}
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="mt-3 w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Verified Review'}
                </button>
              </form>
            )}
          </div>

          <div className="space-y-4 lg:col-span-2">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                No verified reviews yet. Be the first verified buyer to review this product!
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review._id} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {review.user?.name || 'Student'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified Buyer
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <RatingStars rating={review.rating} />
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
