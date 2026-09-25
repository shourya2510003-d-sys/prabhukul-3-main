const fs = require('fs');

const galleryImages = fs.readdirSync('public/images/gallery/').filter(f => f.match(/\.(jpg|jpeg|png)$/)).map(f => `/images/gallery/${f}`);

let content = fs.readFileSync('src/data/catalog.js', 'utf8');

// Replace all wordpress image links
content = content.replace(/image: 'https:\/\/prabhukul\.com\/wp-content[^']*'/g, (match) => {
    // Pick a random image from the gallery
    const randomImg = galleryImages[Math.floor(Math.random() * galleryImages.length)];
    return `image: '${randomImg}'`;
});

fs.writeFileSync('src/data/catalog.js', content);

// Also fix Shop/index.jsx
let shopContent = fs.readFileSync('src/pages/Shop/index.jsx', 'utf8');
shopContent = shopContent.replace(/\/images\/prabhukuldana,powder\/prabhukulposter\/image\.png/g, galleryImages[0]);
fs.writeFileSync('src/pages/Shop/index.jsx', shopContent);

// Also fix BestSellers.jsx
let bsContent = fs.readFileSync('src/components/sections/BestSellers.jsx', 'utf8');
bsContent = bsContent.replace(/\/images\/prabhukuldana,powder\/[^"']+/g, galleryImages[1]);
fs.writeFileSync('src/components/sections/BestSellers.jsx', bsContent);

// Also fix ProductReviews.jsx
let prContent = fs.readFileSync('src/components/sections/ProductReviews.jsx', 'utf8');
prContent = prContent.replace(/\/images\/reviews\/customer-[123]\.jpg/g, galleryImages[2]);
fs.writeFileSync('src/components/sections/ProductReviews.jsx', prContent);

console.log('Fixed broken image links');
