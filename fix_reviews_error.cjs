const fs = require('fs');
let content = fs.readFileSync('src/components/sections/ProductReviews.jsx', 'utf8');
content = content.replace(/className="w-full h-full object-cover/g, `onError={(e) => { e.target.onerror = null; e.target.src = '/images/gallery/logo.png'; }}\n              className="w-full h-full object-cover`);
fs.writeFileSync('src/components/sections/ProductReviews.jsx', content);
