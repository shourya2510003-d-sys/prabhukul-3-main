const fs = require('fs');

let content = fs.readFileSync('src/data/catalog.js', 'utf8');

const imports = `import superCompoundHing from '../assets/images/super-compound-hing.png';
import classicBox from '../assets/images/product-classic-box.jpg';
import idealBox from '../assets/images/product-ideal-box.jpg';
import selectGoli from '../assets/images/product-select-goli.jpg';
import teaDiamond from '../assets/images/uploaded-tea-diamond.jpg';
import teaPremium from '../assets/images/uploaded-tea-premium.jpg';
import digestivesImg from '../assets/images/uploaded-digestives.jpg';
`;

// Remove existing imports
content = content.replace(/import superCompoundHing.*?\n/, '');

// Add new imports
content = imports + '\n' + content;

// Replace images based on category/title
// We can use a regex to replace image fields
content = content.replace(/image: '.*?'/g, (match, offset, string) => {
    // Look backwards to find the title or category
    const chunk = string.substring(Math.max(0, offset - 200), offset);
    if (chunk.includes("Tea 250 GM'")) {
        return "image: teaPremium";
    }
    if (chunk.includes("Diamond Tea")) {
        return "image: teaDiamond";
    }
    if (chunk.includes("category: 'Digestive'")) {
        return "image: digestivesImg";
    }
    if (chunk.includes("Compound Hing")) {
        return "image: superCompoundHing";
    }
    if (chunk.includes("Select Hing")) {
        return "image: classicBox";
    }
    if (chunk.includes("Hing Dana")) {
        return "image: idealBox";
    }
    return "image: selectGoli";
});

fs.writeFileSync('src/data/catalog.js', content);
console.log('Fixed catalog.js');
