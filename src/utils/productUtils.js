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

  // Re-sort to enforce priority: Select Hing, Special Compound Hing, Hing Peda, Anardana on top
  const getProductPriority = (p) => {
    const title = (p.title || '').toLowerCase();
    // Top 4 picks specifically requested: Select Hing, Special Compound, Hing Peda, Anardana
    if (title.includes('select hing')) return 1;
    if (title.includes('special compound hing')) return 2;
    if (title.includes('hing peda')) return 3;
    if (title.includes('anardana')) return 4;
    // Hing Goli right after top highlights
    if (title.includes('hing goli')) return 5;
    // Demote Super Compound & Local Hing
    if (title.includes('super compound')) return 12;
    if (title.includes('local hing')) return 13;
    if (title === 'compound hing powder 25 gm' || title.startsWith('compound hing powder')) return 14;
    if (p.category === 'Hing') return 6;
    if (p.category === 'Digestive') return 7;
    if (p.category === 'Hing Dana') return 8;
    if (p.category === 'Tea') return 9;
    return 99;
  };

  uniqueProducts.sort((a, b) => {
    const pA = getProductPriority(a);
    const pB = getProductPriority(b);
    if (pA !== pB) return pA - pB;
    // Secondary sort: higher price or higher weight first
    return (b.price || 0) - (a.price || 0);
  });
  
  return uniqueProducts;
}
