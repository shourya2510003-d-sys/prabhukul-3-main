const fs = require('fs');
let content = fs.readFileSync('src/pages/Shop/index.jsx', 'utf8');

// Insert import if not exists
if (!content.includes('hero-slide-5.jpg')) {
    content = content.replace(/import { Link } from 'react-router-dom';/, `import { Link } from 'react-router-dom';\nimport shopBannerImg from '../../assets/images/hero-slide-5.jpg';`);
}

content = content.replace(/src="\/images\/gallery\/20250116_184230\.jpg"/, 'src={shopBannerImg}');
fs.writeFileSync('src/pages/Shop/index.jsx', content);
console.log('Fixed Shop.jsx');
