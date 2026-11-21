// Client API for Prabhukul Smart Offers Engine
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

/**
 * Evaluate cart against active promotional offers
 * Returns complete authoritative pricing breakdown, unlocked gifts, and next-tier savings
 */
export async function evaluateOffers({ items, customer, shippingState }) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/offers/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: (items || []).map(i => ({
          productId: Number(i.id || i.productId),
          quantity: Number(i.quantity) || 1,
          price: Number(i.price) || 0,
          title: i.title || i.name,
          category: i.category,
          isDealProduct: Boolean(i.isDealProduct),
          dealTier: i.dealTier
        })),
        customer,
        shippingState
      })
    });

    if (!res.ok) {
      throw new Error(`Evaluation failed with status ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.warn('Backend offer evaluation fallback:', err);
    // Graceful offline fallback
    const normalItems = (items || []).filter(i => !i.isDealProduct);
    const dealItems = (items || []).filter(i => i.isDealProduct);
    const normalSubtotal = normalItems.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
    const dealsSubtotal = dealItems.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
    const subtotal = normalSubtotal + dealsSubtotal;
    const subtotalPaise = Math.round(subtotal * 100);
    const eligiblePaise = Math.round(normalSubtotal * 100);
    const shippingPaise = eligiblePaise >= 39900 ? 0 : 7900;
    
    return {
      eligibleThresholdSubtotalPaise: eligiblePaise,
      normalMerchandisePaise: eligiblePaise,
      promotionalDealsPaise: Math.round(dealsSubtotal * 100),
      originalSubtotalPaise: subtotalPaise,
      totalDiscountPaise: 0,
      shippingPaise,
      finalPayablePaise: subtotalPaise + shippingPaise,
      activeTiers: eligiblePaise >= 99900 ? [1, 2, 3] : eligiblePaise >= 59900 ? [1, 2] : eligiblePaise >= 39900 ? [1] : [],
      unlockedDeals: [],
      lockedTiers: [],
      appliedOffers: [],
      unlockedGifts: [],
      nextTier: eligiblePaise < 39900 ? {
        neededAmountPaise: 39900 - eligiblePaise,
        rewardDescription: 'Tier 1 Exclusive Deals & Free Delivery',
        tierCode: 'TIER_1'
      } : null
    };
  }
}

/**
 * Fetch all public active offers for badges and product promo cards
 */
export async function fetchActiveOffers() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/offers/active`);
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.warn('Could not fetch active offers:', err);
    return [];
  }
}

/**
 * Admin: Fetch offers list
 */
export async function fetchAdminOffers(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE_URL}/api/admin/offers${query ? `?${query}` : ''}`);
  if (!res.ok) throw new Error('Failed to fetch admin offers');
  return await res.json();
}

/**
 * Admin: Create an offer
 */
export async function createAdminOffer(offerData) {
  const res = await fetch(`${API_BASE_URL}/api/admin/offers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offerData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to create offer');
  }
  return await res.json();
}

/**
 * Admin: Update an offer
 */
export async function updateAdminOffer(id, offerData) {
  const res = await fetch(`${API_BASE_URL}/api/admin/offers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offerData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to update offer');
  }
  return await res.json();
}

/**
 * Admin: Toggle offer active status
 */
export async function toggleOfferStatus(id, isActive) {
  const res = await fetch(`${API_BASE_URL}/api/admin/offers/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isActive })
  });
  if (!res.ok) throw new Error('Failed to toggle status');
  return await res.json();
}

/**
 * Admin: Archive offer
 */
export async function archiveOffer(id) {
  const res = await fetch(`${API_BASE_URL}/api/admin/offers/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to archive offer');
  return await res.json();
}

/**
 * Admin: Fetch offers analytics summary
 */
export async function fetchOfferAnalyticsSummary() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/offers/analytics/summary`);
    if (!res.ok) return { totalOffers: 0, activeOffers: 0, totalRedemptions: 0, totalSavingsRupees: 0 };
    return await res.json();
  } catch (err) {
    return { totalOffers: 0, activeOffers: 0, totalRedemptions: 0, totalSavingsRupees: 0 };
  }
}
