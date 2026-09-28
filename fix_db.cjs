const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

content = content.replace(/if \(\!localStorage\.getItem\(STORAGE_KEYS\.HOMEPAGE\)\) \{/, 'if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE) || needsReset) {');

fs.writeFileSync('src/services/db.js', content);
console.log('Fixed db.js to reset HOMEPAGE too');
