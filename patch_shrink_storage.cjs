const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

const shrinkCode = `
export async function shrinkLocalStorageImages() {
  if (localStorage.getItem('pk_shrunk_v2')) return;
  
  const compressBase64 = (base64Str) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_SIZE = 400; // Aggressive compression
      let width = img.width;
      let height = img.height;
      if (width > height && width > MAX_SIZE) {
        height *= MAX_SIZE / width;
        width = MAX_SIZE;
      } else if (height > MAX_SIZE) {
        width *= MAX_SIZE / height;
        height = MAX_SIZE;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.5)); // Low quality for extreme space saving
    };
    img.onerror = () => resolve(base64Str);
    img.src = base64Str;
  });

  const traverseAndShrink = async (obj) => {
    let mutated = false;
    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) {
        if (typeof obj[i] === 'string' && obj[i].startsWith('data:image/') && obj[i].length > 30000) {
          obj[i] = await compressBase64(obj[i]);
          mutated = true;
        } else if (typeof obj[i] === 'object' && obj[i] !== null) {
          if (await traverseAndShrink(obj[i])) mutated = true;
        }
      }
    } else if (typeof obj === 'object' && obj !== null) {
      for (const key of Object.keys(obj)) {
        if (typeof obj[key] === 'string' && obj[key].startsWith('data:image/') && obj[key].length > 30000) {
          obj[key] = await compressBase64(obj[key]);
          mutated = true;
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          if (await traverseAndShrink(obj[key])) mutated = true;
        }
      }
    }
    return mutated;
  };

  const keysToCheck = ['pk_products_v2', 'pk_homepage', 'pk_media_v2'];
  for (const key of keysToCheck) {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const changed = await traverseAndShrink(parsed);
        if (changed) {
          // Temporarily remove to avoid quota limit while setting the new one
          localStorage.removeItem(key);
          localStorage.setItem(key, JSON.stringify(parsed));
        }
      } catch(e) {
        console.error("Shrink err", e);
      }
    }
  }
  
  localStorage.setItem('pk_shrunk_v2', 'true');
  console.log("Local storage images successfully shrunk!");
}

`;

const initDBReplace = `export function initDB() {
  if (isInitialized) return;
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    // Aggressive cleanup of old keys to free up localStorage quota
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

// Inject the shrink function above initDB
content = content.replace('export function initDB() {', shrinkCode + '\n' + initDBReplace);
fs.writeFileSync('src/services/db.js', content);
