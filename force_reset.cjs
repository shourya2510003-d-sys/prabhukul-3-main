const fs = require('fs');

let content = fs.readFileSync('src/services/db.js', 'utf8');

content = content.replace(/let needsReset = false;/, 'let needsReset = true; // Forced reset for new images');

fs.writeFileSync('src/services/db.js', content);
console.log('Forced db.js reset');
