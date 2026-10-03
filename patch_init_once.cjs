const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

const replaceStr = `let isInitialized = false;

export function initDB() {
  if (isInitialized) return;
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    migrateStorageToIDB();
    initImageInterceptor();
  }
`;

content = content.replace(
  "export function initDB() {\n  migrateStorageToIDB();\n  initImageInterceptor();",
  replaceStr
);

fs.writeFileSync('src/services/db.js', content);
