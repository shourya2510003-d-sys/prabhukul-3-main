const { products } = require('./src/data/catalog.js');
console.log(products.map(p => `${p.title}: ${p.price}`).join('\n'));
