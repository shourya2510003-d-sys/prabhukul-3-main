const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

const oldInitDB = `// Initialize localStorage with initial data if not already set
export function initDB() {
  const currentProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  let needsReset = false;
  if (localStorage.getItem('pk_data_version') !== 'v6') {
    needsReset = true;
    localStorage.setItem('pk_data_version', 'v6');
  }
  if (currentProducts) {
    try {
      const parsed = JSON.parse(currentProducts);
      if (!Array.isArray(parsed) || parsed.length < 31) {
        needsReset = true;
      }
    } catch (e) {
      needsReset = true;
    }
  }
  if (!currentProducts || needsReset) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(initialProducts));
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE) || needsReset) {`;

const newInitDB = `// Initialize localStorage with initial data if not already set
export function initDB() {
  let needsProductsReset = false;
  let needsHomepageReset = false;
  
  // Only reset on version change, NEVER dynamically on length
  if (localStorage.getItem('pk_data_version') !== 'v7') {
    needsProductsReset = true;
    needsHomepageReset = true;
    localStorage.setItem('pk_data_version', 'v7');
  }
  
  const currentProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (!currentProducts) {
    needsProductsReset = true;
  }
  
  if (needsProductsReset) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(initialProducts));
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE) || needsHomepageReset) {`;

content = content.replace(oldInitDB, newInitDB);
fs.writeFileSync('src/services/db.js', content);
