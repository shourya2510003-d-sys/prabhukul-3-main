const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

// Add Firebase imports to the top
const imports = `import { initFirebaseSync, pushToFirebase } from './firebase';\n`;
if (!content.includes('initFirebaseSync')) {
  content = imports + content;
}

// Modify initDB to call initFirebaseSync
content = content.replace(
  'initImageInterceptor();',
  `initImageInterceptor();\n    initFirebaseSync();`
);

// We need to patch the saveToStorage function to also push to Firebase
const oldSave = `const saveToStorage = (key, data) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};`;

const newSave = `const saveToStorage = (key, data) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
    // Push to Firebase depending on the key
    if (key === STORAGE_KEYS.PRODUCTS) {
      pushToFirebase("prabhukul", "products", "items", data);
    } else if (key === STORAGE_KEYS.HOMEPAGE) {
      pushToFirebase("prabhukul", "homepage", "data", data);
    } else if (key === STORAGE_KEYS.MEDIA) {
      pushToFirebase("prabhukul", "media", "items", data);
    }
  }
};`;

content = content.replace(oldSave, newSave);

fs.writeFileSync('src/services/db.js', content);
