const fs = require('fs');
let content = fs.readFileSync('src/components/sections/ProductReviews.jsx', 'utf8');

content = content.replace(/portrait: 'https:\/\/images\.unsplash\.com[^']*'/g, 'portrait: "/images/gallery/20250116_184410.jpg"');

fs.writeFileSync('src/components/sections/ProductReviews.jsx', content);
