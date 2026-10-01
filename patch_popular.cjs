const fs = require('fs');

let content = fs.readFileSync('src/components/sections/PopularHings.jsx', 'utf8');

const filterLogic = `
  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);
`;

const groupingLogic = `
  // Group products by base name to show unique product types
  function getBaseName(title) {
    return title.replace(/\\s*\\d+\\s*[gG][mM].*/, '').trim();
  }

  const groupedProducts = [];
  const seenBaseNames = new Set();
  
  const filteredByCategory = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  filteredByCategory.forEach(p => {
    const base = getBaseName(p.title);
    if (!seenBaseNames.has(base)) {
      seenBaseNames.add(base);
      groupedProducts.push(p);
    }
  });

  const filteredProducts = groupedProducts;
`;

content = content.replace(filterLogic, groupingLogic);

// Change button in ProductCard
content = content.replace(
  /<button[\s\S]*?onClick=\{handleAddToCart\}[\s\S]*?Add to cart[\s\S]*?<\/button>/,
  `<Link 
            to={\`/product/\${product.id}\`}
            className="w-8.5 h-8.5 bg-[#163728] hover:bg-[#0C1C12] text-white rounded-full flex items-center justify-center transition-all duration-[220ms] ease-in-out hover:scale-105 active:scale-95 shadow-sm shrink-0" 
            title="Select Options"
            aria-label="Select Options"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
          </Link>`
);

content = content.replace(/const handleAddToCart = [\s\S]*?\};\n\n/, '');

fs.writeFileSync('src/components/sections/PopularHings.jsx', content);
console.log('Patched PopularHings');
