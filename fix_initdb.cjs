const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

const regex = /export function initDB\(\) \{[\s\S]*?if \(typeof window !== 'undefined'\) \{[\s\S]*?initImageInterceptor\(\);\n  \}\n/g;
const matches = content.match(regex);
if (matches && matches.length > 0) {
  // Replace the entire duplicated section with a single clean one
  content = content.replace(regex, `export function initDB() {
  if (isInitialized) return;
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('pk_products');
      localStorage.removeItem('pk_media');
    } catch(e) {}
    
    shrinkLocalStorageImages();
    migrateStorageToIDB();
    initImageInterceptor();
  }
`);
}
fs.writeFileSync('src/services/db.js', content);
