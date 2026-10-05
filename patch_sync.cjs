const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

const oldSaveToStorage = `function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}`;

const newSaveToStorage = `function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
  // Auto-sync to Firebase to prevent data loss on reload
  if (typeof window !== 'undefined') {
    if (key === 'pk_products_v2') pushToFirebase("prabhukul", "products", "items", data).catch(console.error);
    if (key === 'pk_homepage') pushToFirebase("prabhukul", "homepage", "data", data).catch(console.error);
    if (key === 'pk_media_v2') pushToFirebase("prabhukul", "media", "items", data).catch(console.error);
  }
}`;

content = content.replace(oldSaveToStorage, newSaveToStorage);
fs.writeFileSync('src/services/db.js', content);
