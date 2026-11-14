/**
 * SEO URL Slug Helper
 * Creates clean, keyword-dense URLs for Google Search rankings
 */
export function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/&/g, '-and-')      // Replace & with 'and'
    .replace(/[^\w\-]+/g, '')    // Remove all non-word chars
    .replace(/\-\-+/g, '-')      // Replace multiple - with single -
    .replace(/^-+/, '')          // Trim - from start of text
    .replace(/-+$/, '');         // Trim - from end of text
}

export function getProductSlug(product) {
  if (!product) return '';
  return product.slug || slugify(product.title) || `product-${product.id}`;
}

export function getProductUrl(product) {
  if (!product) return '/shop';
  const slug = getProductSlug(product);
  return `/product/${slug}`;
}

export function getCategorySlug(categoryName) {
  if (!categoryName) return '';
  return slugify(categoryName);
}

export function getCategoryUrl(categoryName) {
  if (!categoryName || categoryName === 'All' || categoryName === 'All Products') {
    return '/shop';
  }
  return `/shop?category=${encodeURIComponent(categoryName)}`;
}

