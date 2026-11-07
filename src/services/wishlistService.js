import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { getCurrentCustomer } from './customerAuth';

const LOCAL_WISHLIST_KEY = 'pk_customer_wishlist';

/**
 * Get current customer wishlist items (array of product objects)
 */
export function getWishlist() {
  try {
    const raw = localStorage.getItem(LOCAL_WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Check if a product ID is wishlisted
 */
export function isProductInWishlist(productId) {
  const list = getWishlist();
  return list.some(item => String(item.id) === String(productId));
}

/**
 * Toggle Wishlist for a product.
 * Automatically syncs with Firestore if customer is logged in.
 */
export async function toggleWishlist(product) {
  if (!product || !product.id) return { wishlisted: false, count: 0 };

  let currentList = getWishlist();
  const existsIndex = currentList.findIndex(item => String(item.id) === String(product.id));
  let isNowWishlisted = false;

  const itemToSave = {
    id: product.id,
    title: product.title || product.name || 'Prabhukul Hing Product',
    price: product.price || 0,
    originalPrice: product.originalPrice || 0,
    image: product.image || (product.images && product.images[0]) || '/images/gallery/logo.png',
    category: product.category || 'Hing',
    addedAt: new Date().toISOString()
  };

  if (existsIndex >= 0) {
    // Remove
    currentList.splice(existsIndex, 1);
    isNowWishlisted = false;
  } else {
    // Add
    currentList.unshift(itemToSave);
    isNowWishlisted = true;
  }

  // Save to localStorage for instant UI feedback
  try {
    localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(currentList));
  } catch (e) {}

  // Broadcast event for all components (Navbar, cards, product page)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pk_wishlist_updated', {
      detail: { wishlisted: isNowWishlisted, productId: product.id, count: currentList.length }
    }));
  }

  // Sync to Firestore customer profile if logged in
  const customer = getCurrentCustomer();
  if (customer?.customerId) {
    try {
      const custDocRef = doc(db, 'customers', customer.customerId);
      await updateDoc(custDocRef, {
        wishlist: currentList,
        lastWishlistUpdated: new Date().toISOString(),
        // Schedule next reminder for 2 days later
        nextWishlistNotificationAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
      });
    } catch (err) {
      console.debug('Firestore wishlist sync fallback:', err?.message);
    }
  }

  return { wishlisted: isNowWishlisted, count: currentList.length };
}

/**
 * Check if the customer has pending 2-day reminder notifications for their wishlist
 */
export function checkWishlistNotificationStatus() {
  const list = getWishlist();
  if (list.length === 0) return null;

  const lastNotified = localStorage.getItem('pk_wishlist_last_notified');
  const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  if (!lastNotified || (now - Number(lastNotified)) >= twoDaysMs) {
    return {
      due: true,
      items: list,
      count: list.length
    };
  }

  return null;
}

export function markWishlistNotified() {
  localStorage.setItem('pk_wishlist_last_notified', Date.now().toString());
}
