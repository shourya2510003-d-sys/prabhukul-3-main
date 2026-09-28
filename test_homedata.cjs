const fs = require('fs');

// We can't import ES modules directly in CJS easily without dynamic import, but we can just regex the file
const content = fs.readFileSync('src/data/homeData.js', 'utf8');
const catMatch = content.match(/export const categories = (\[[\s\S]*?\]);/);
console.log(catMatch[1]);
