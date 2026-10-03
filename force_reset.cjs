const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

content = content.replace(/v5/g, 'v6');

const oldCheck = `  if (currentProducts) {
    try {
      const parsed = JSON.parse(currentProducts);
      const p1 = parsed.find(p => p.id === 1);
      if (p1 && p1.image.startsWith('http')) {
        needsReset = true;
      }
    } catch (e) {
      needsReset = true;
    }
  }`;

const newCheck = `  if (currentProducts) {
    try {
      const parsed = JSON.parse(currentProducts);
      if (!Array.isArray(parsed) || parsed.length < 31) {
        needsReset = true;
      }
    } catch (e) {
      needsReset = true;
    }
  }`;
  
content = content.replace(oldCheck, newCheck);
fs.writeFileSync('src/services/db.js', content);
