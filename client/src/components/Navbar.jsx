import { Link, NavLink } from 'react-router-dom';
import { Heart, ShoppingBag, ShieldCheck, Package, LogOut, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span>UniMerch</span>
        </Link>

        <nav className="flex items-center gap-5">
          <NavLink to="/" className={navLinkClass}>
            Shop
          </NavLink>

          <NavLink to="/wishlist" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Saved</span>
              {wishlistCount > 0 && (
                <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-xs font-semibold text-rose-700">
                  {wishlistCount}
                </span>
              )}
            </span>
          </NavLink>

          {user && (
            <NavLink to="/orders" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-4 w-4" />
                <span className="hidden sm:inline">Orders</span>
              </span>
            </NavLink>
          )}

          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5 text-amber-700">
                <ShieldCheck className="h-4 w-4" />
                <span>Admin</span>
              </span>
            </NavLink>
          )}

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50"
          >
            <ShoppingBag className="h-4 w-4 text-indigo-600" />
            <span>Cart</span>
            {itemCount > 0 && (
              <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              <span className="hidden text-xs font-medium text-slate-600 md:inline">
                {user.name}
              </span>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
