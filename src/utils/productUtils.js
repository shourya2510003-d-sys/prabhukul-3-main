/**
 * Helper utilities for product variants and weights
 */

export function getBaseName(title = '') {
  return String(title).replace(/\s*\d+\s*[gG][mM].*/, '').trim();
}

export function getWeightGrams(title = '') {
  const match = String(title).match(/(\d+)\s*([kK]?[gG][mM]?)/i);
  if (!match) return 0;
  const num = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  if (unit.startsWith('k')) return num * 1000;
  return num;
}

/**
 * Filter list of products to unique base names, selecting the highest weight variant for each
 * e.g. 100 GM over 10 GM, 25 GM over 10 GM
 * Preserves category priority: Hing -> Digestive -> Hing Dana -> Tea
 */
export function getHighestVariantProducts(products = []) {
  if (!Array.isArray(products) || products.length === 0) return [];
  
  // Sort products with highest weight first within their groups
  const sorted = [...products].sort((a, b) => getWeightGrams(b.title) - getWeightGrams(a.title));
  
  const uniqueProducts = [];
  const seenBase = new Set();
  
  sorted.forEach(p => {
    const base = getBaseName(p.title);
    if (!seenBase.has(base)) {
      seenBase.add(base);
      uniqueProducts.push(p);
    }
  });

  // Re-sort to enforce Category Priority: Hing (1), Digestive (2), Hing Dana (3), Tea (4)
  const catPriority = { 'Hing': 1, 'Digestive': 2, 'Hing Dana': 3, 'Tea': 4 };
  uniqueProducts.sort((a, b) => {
    const pA = catPriority[a.category] || 99;
    const pB = catPriority[b.category] || 99;
    if (pA !== pB) return pA - pB;
    // Secondary sort: higher price or higher weight first
    return (b.price || 0) - (a.price || 0);
  });
  
  return uniqueProducts;
}
