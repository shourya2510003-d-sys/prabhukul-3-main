const fs = require('fs');

let content = fs.readFileSync('src/data/homeData.js', 'utf8');

// replace popHing1 and popHing2 imports
content = content.replace(/import popHing1 from '\.\.\/assets\/images\/product-classic-box\.jpg';/, "import popHing1 from '../assets/images/super-compound-hing.png';");
content = content.replace(/import popHing2 from '\.\.\/assets\/images\/product-ideal-box\.jpg';/, "import popHing2 from '../assets/images/hero-pink-box.png';");

fs.writeFileSync('src/data/homeData.js', content);
console.log('Replaced JPG products with transparent PNGs in homeData');
