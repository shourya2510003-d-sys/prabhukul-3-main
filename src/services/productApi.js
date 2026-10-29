// Enterprise Backend API Client for Prabhukul Products
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';

/**
 * Fetch products from backend
 * @param {boolean} includeAll If true, returns all products including inactive (for Admin)
 */
export async function fetchProductsFromBackend(includeAll = false) {
  try {
    const url = `${API_BASE_URL}/api/products${includeAll ? '?all=true' : ''}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: Failed to fetch products from backend`);
    }
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn('Backend API unavailable, using cached storage fallback:', err.message);
    return null;
  }
}

/**
 * Save / Update a product via Backend API
 * @param {Object} product 
 */
export async function saveProductToBackend(product) {
  const isEdit = Boolean(product.id);
  const url = isEdit ? `${API_BASE_URL}/api/products/${product.id}` : `${API_BASE_URL}/api/products`;
  const method = isEdit ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product)
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || errorData.error || `HTTP ${res.status}: Failed to save product`);
  }

  return await res.json();
}

/**
 * Toggle product active / inactive visibility
 * @param {number|string} id 
 * @param {boolean} visible 
 */
export async function toggleProductStatusOnBackend(id, visible) {
  const url = `${API_BASE_URL}/api/products/${id}/toggle-status`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visible })
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || errorData.error || `HTTP ${res.status}: Failed to toggle product status`);
  }

  return await res.json();
}

/**
 * Delete a product on Backend
 * @param {number|string} id 
 */
export async function deleteProductOnBackend(id) {
  const url = `${API_BASE_URL}/api/products/${id}`;
  const res = await fetch(url, { method: 'DELETE' });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || errorData.error || `HTTP ${res.status}: Failed to delete product`);
  }

  return await res.json();
}
