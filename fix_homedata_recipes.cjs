const fs = require('fs');

let content = fs.readFileSync('src/data/homeData.js', 'utf8');

// Replace Unsplash in recipes
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1505253758473[^']*'/g, 'image: hingCatImg');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1596797038530[^']*'/g, 'image: hingDanaCatImg');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1585937421612[^']*'/g, 'image: popHing1');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1571934811356[^']*'/g, 'image: teaCatImg');

fs.writeFileSync('src/data/homeData.js', content);
console.log('Replaced recipe Unsplash with local imports');
