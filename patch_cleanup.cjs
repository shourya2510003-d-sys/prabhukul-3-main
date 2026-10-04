const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

const cleanupCode = `export function initDB() {
  if (isInitialized) return;
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    // Aggressive cleanup of old keys to free up localStorage quota
    try {
      localStorage.removeItem('pk_products');
      localStorage.removeItem('pk_media');
      localStorage.removeItem('pk_test');
    } catch(e) {}
    
    migrateStorageToIDB();
    initImageInterceptor();
  }
`;

content = content.replace(
  `export function initDB() {\n  if (isInitialized) return;\n  isInitialized = true;\n  \n  if (typeof window !== 'undefined') {\n    migrateStorageToIDB();\n    initImageInterceptor();\n  }`,
  cleanupCode
);

fs.writeFileSync('src/services/db.js', content);
