import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setWishlistItems([]);
      setWishlistIds(new Set());
      return;
    }
    try {
      const data = await apiRequest('/wishlist');
      setWishlistItems(data.items);
      setWishlistIds(new Set(data.items.map((item) => item._id)));
    } catch {
      // Keep previous state on transient error
    }
  }, [user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const toggleWishlist = async (product) => {
    if (!user) {
      throw new Error('AUTH_REQUIRED');
    }
    const productId = typeof product === 'string' ? product : product._id;

    // Optimistic update
    const currentlySaved = wishlistIds.has(productId);
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (currentlySaved) next.delete(productId);
      else next.add(productId);
      return next;
    });

    try {
      const res = await apiRequest('/wishlist/toggle', {
        method: 'POST',
        body: { productId },
      });
      setWishlistIds(new Set(res.wishlistIds));
      await refreshWishlist();
      return res.saved;
    } catch (err) {
      await refreshWishlist();
      throw err;
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistIds,
        wishlistCount: wishlistIds.size,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
