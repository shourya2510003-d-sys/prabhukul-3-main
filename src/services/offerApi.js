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
    
    const tierCatalog = [
      {
        tierNumber: 1,
        name: 'Tier 1: Bronze Delight',
        minSubtotalPaise: 39900,
        deals: [
          {
            productId: 1,
            tierNumber: 1,
            name: 'Premium Hing Goli (Pellets) 10 GM',
            promotionalPricePaise: 100,
            originalPricePaise: 2000,
            image: 'https://res.cloudinary.com/qdq7ult5/image/upload/v1793052401/prabhukul/product_images/11.png',
          },
        ],
      },
      {
        tierNumber: 2,
        name: 'Tier 2: Silver Feast',
        minSubtotalPaise: 59900,
        deals: [
          {
            productId: 23,
            tierNumber: 2,
            name: 'Premium Hing Peda 100 GM',
            promotionalPricePaise: 4900,
            originalPricePaise: 10000,
            image: 'https://res.cloudinary.com/qdq7ult5/image/upload/v1793052433/prabhukul/product_images/23.png',
          },
        ],
      },
      {
        tierNumber: 3,
        name: 'Tier 3: Royal Gold',
        minSubtotalPaise: 99900,
        deals: [
          {
            productId: 32,
            tierNumber: 3,
            name: 'Diamond Tea 250 GM',
            promotionalPricePaise: 5900,
            originalPricePaise: 12000,
            image: 'https://res.cloudinary.com/qdq7ult5/image/upload/v1793052445/prabhukul/product_images/32.png',
          },
        ],
      },
    ];

    const unlockedDeals = [];
    const lockedTiers = [];
    for (const t of tierCatalog) {
      if (eligiblePaise >= t.minSubtotalPaise) {
        unlockedDeals.push(...t.deals);
      } else {
        lockedTiers.push({
          tierNumber: t.tierNumber,
          name: t.name,
          minSubtotalPaise: t.minSubtotalPaise,
          neededAmountPaise: t.minSubtotalPaise - eligiblePaise,
          previewDeals: t.deals,
        });
      }
    }

    return {
      eligibleThresholdSubtotalPaise: eligiblePaise,
      normalMerchandisePaise: eligiblePaise,
      promotionalDealsPaise: Math.round(dealsSubtotal * 100),
      originalSubtotalPaise: subtotalPaise,
      totalDiscountPaise: 0,
      shippingPaise,
      finalPayablePaise: subtotalPaise + shippingPaise,
      activeTiers: eligiblePaise >= 99900 ? [1, 2, 3] : eligiblePaise >= 59900 ? [1, 2] : eligiblePaise >= 39900 ? [1] : [],
      unlockedDeals,
      lockedTiers,
      appliedOffers: [],
      unlockedGifts: [],
      nextTier: lockedTiers[0]
        ? {
            neededAmountPaise: lockedTiers[0].neededAmountPaise,
            rewardDescription: `${lockedTiers[0].name} Exclusive Deals`,
            tierCode: `TIER_${lockedTiers[0].tierNumber}`,
          }
        : null,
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
