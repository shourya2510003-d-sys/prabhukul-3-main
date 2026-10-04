const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

// Find everything from export function initDB() { to let needsProductsReset = false;
const startIndex = content.indexOf('export function initDB() {');
const endIndex = content.indexOf('let needsProductsReset = false;');

if (startIndex !== -1 && endIndex !== -1) {
  const newInitDB = `export function initDB() {
  if (isInitialized) return;
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('pk_products');
      localStorage.removeItem('pk_media');
      localStorage.removeItem('pk_test');
    } catch(e) {}
    
    shrinkLocalStorageImages();
    migrateStorageToIDB();
    initImageInterceptor();
  }

  `;
  
  content = content.substring(0, startIndex) + newInitDB + content.substring(endIndex);
  fs.writeFileSync('src/services/db.js', content);
}
