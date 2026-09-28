const fs = require('fs');
let content = fs.readFileSync('src/data/catalog.js', 'utf8');

content = content.replace(/import classicBox from '\.\.\/assets\/images\/product-classic-box\.jpg';/, "import classicBox from '../assets/images/hero-pink-box.png';");
content = content.replace(/import idealBox from '\.\.\/assets\/images\/product-ideal-box\.jpg';/, "import idealBox from '../assets/images/hero-powder-bowl.png';");
content = content.replace(/import selectGoli from '\.\.\/assets\/images\/product-select-goli\.jpg';/, "import selectGoli from '../assets/images/super-compound-hing.png';");

fs.writeFileSync('src/data/catalog.js', content);
