const fs = require('fs');

let dbContent = fs.readFileSync('src/services/db.js', 'utf8');

const migrationCode = `
// ─────────────────────────────────────────────────────────────
// INDEXEDDB & STORAGE MIGRATION (Bypass 5MB Quota)
// ─────────────────────────────────────────────────────────────
export function initImageInterceptor() {
  const resolveImage = (img) => {
    const src = img.getAttribute('src');
    if (src && src.startsWith('idb://')) {
      const key = src.replace('idb://', '');
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onsuccess = (e) => {
        const db = e.target.result;
        if (db.objectStoreNames.contains('images')) {
          const tx = db.transaction('images', 'readonly');
          const getReq = tx.objectStore('images').get(key);
          getReq.onsuccess = () => {
            if (getReq.result) {
              img.src = getReq.result;
            }
          };
        }
      };
    }
  };

  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mutation => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
        resolveImage(mutation.target);
      } else if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(node => {
          if (node.tagName === 'IMG') resolveImage(node);
          if (node.querySelectorAll) {
            node.querySelectorAll('img').forEach(resolveImage);
          }
        });
      }
    });
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  document.querySelectorAll('img').forEach(resolveImage);
}

export async function migrateStorageToIDB() {
  const request = indexedDB.open('PrabhukulDB', 1);
  request.onupgradeneeded = e => {
    if (!e.target.result.objectStoreNames.contains('images')) e.target.result.createObjectStore('images');
    if (!e.target.result.objectStoreNames.contains('videos')) e.target.result.createObjectStore('videos');
  };
  
  request.onsuccess = async (e) => {
    const db = e.target.result;
    
    const saveToIDB = (base64) => new Promise(resolve => {
      const key = 'img_' + Math.random().toString(36).substring(2, 10) + Date.now();
      const tx = db.transaction('images', 'readwrite');
      tx.objectStore('images').put(base64, key);
      tx.oncomplete = () => resolve('idb://' + key);
    });

    const traverseAndMigrate = async (obj) => {
      let mutated = false;
      if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i++) {
          if (typeof obj[i] === 'string' && obj[i].startsWith('data:image/') && obj[i].length > 1000) {
            obj[i] = await saveToIDB(obj[i]);
            mutated = true;
          } else if (typeof obj[i] === 'object' && obj[i] !== null) {
            if (await traverseAndMigrate(obj[i])) mutated = true;
          }
        }
      } else if (typeof obj === 'object' && obj !== null) {
        for (const key of Object.keys(obj)) {
          if (typeof obj[key] === 'string' && obj[key].startsWith('data:image/') && obj[key].length > 1000) {
            obj[key] = await saveToIDB(obj[key]);
            mutated = true;
          } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            if (await traverseAndMigrate(obj[key])) mutated = true;
          }
        }
      }
      return mutated;
    };

    const keysToMigrate = ['pk_products_v2', 'pk_media_v2', 'pk_homepage'];
    for (const key of keysToMigrate) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          const changed = await traverseAndMigrate(parsed);
          if (changed) {
            localStorage.setItem(key, JSON.stringify(parsed));
          }
        } catch (err) {
          // ignore parse errors
        }
      }
    }
  };
}
`;

dbContent = dbContent.replace(
  "// Initialize localStorage with initial data if not already set",
  migrationCode + "\n// Initialize localStorage with initial data if not already set"
);

// We need to call these in initDB
dbContent = dbContent.replace(
  "export function initDB() {",
  "export function initDB() {\n  migrateStorageToIDB();\n  initImageInterceptor();"
);

fs.writeFileSync('src/services/db.js', dbContent);
