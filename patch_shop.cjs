const fs = require('fs');

let content = fs.readFileSync('src/pages/Shop/index.jsx', 'utf8');

// Insert grouping logic after sorting
const filterSortLogic = `
  // Sort products
  if (sortBy === 'price-asc') {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating-desc') {
    filteredProducts = [...filteredProducts].sort((a, b) => b.rating - a.rating);
  }
`;

const groupingLogic = `
  // Group products by base name
  function getBaseName(title) {
    return title.replace(/\\s*\\d+\\s*[gG][mM].*/, '').trim();
  }

  const groupedProducts = [];
  const seenBaseNames = new Set();

  filteredProducts.forEach(p => {
    const base = getBaseName(p.title);
    if (!seenBaseNames.has(base)) {
      seenBaseNames.add(base);
      groupedProducts.push(p);
    }
  });

  filteredProducts = groupedProducts;
`;

content = content.replace(filterSortLogic, filterSortLogic + groupingLogic);

// Change Add to cart button to Select Options
content = content.replace(
  /<button[\s\S]*?onClick=\{handleAddToCart\}[\s\S]*?Add to cart[\s\S]*?<\/button>/,
  `<Link
          to={\`/product/\${product.id}\`}
          className="w-10 h-10 rounded-full border border-[#D4A64A] flex items-center justify-center text-[#D4A64A] hover:bg-[#D4A64A] hover:text-white transition-all duration-300"
          title="Select Options"
        >
          <ShoppingCart size={18} strokeWidth={2} />
        </Link>`
);

content = content.replace(/const handleAddToCart = [\s\S]*?\};\n\n/, '');

fs.writeFileSync('src/pages/Shop/index.jsx', content);
console.log('Patched Shop page');
