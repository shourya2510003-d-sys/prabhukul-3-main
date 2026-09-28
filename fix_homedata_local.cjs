const fs = require('fs');

let content = fs.readFileSync('src/data/homeData.js', 'utf8');

// Insert imports at the top if they don't exist
const importsToAdd = `
import hingCatImg from '../assets/images/about-hing-1.jpg';
import digestiveCatImg from '../assets/images/about-digestives.jpg';
import teaCatImg from '../assets/images/about-tea.jpg';
import hingDanaCatImg from '../assets/images/about-hing-2.jpg';
import allProductsCatImg from '../assets/images/ingredients-composite.png';
import popHing1 from '../assets/images/product-classic-box.jpg';
import popHing2 from '../assets/images/product-ideal-box.jpg';
`;

if (!content.includes('hingCatImg')) {
  content = content.replace(/\/\/ 2\. Shop by Category/, importsToAdd + '\n// 2. Shop by Category');
}

// Replace the Unsplash URLs in categories
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1596040033229[^']*'/g, 'image: hingCatImg');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1615486171448[^']*'/g, 'image: digestiveCatImg');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1576092762791[^']*'/g, 'image: teaCatImg');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1611162458324[^']*'/g, 'image: hingDanaCatImg');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1596645511394[^']*'/g, 'image: allProductsCatImg');

// Replace Unsplash in popular Hings
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1559815155[^']*'/g, 'image: popHing1');
content = content.replace(/image: 'https:\/\/images\.unsplash\.com\/photo-1555196168[^']*'/g, 'image: popHing2');

fs.writeFileSync('src/data/homeData.js', content);
console.log('Replaced Unsplash with local imports');
