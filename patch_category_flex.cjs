const fs = require('fs');
let content = fs.readFileSync('src/components/sections/ShopByCategory.jsx', 'utf8');

// Replace the grid container
content = content.replace(
  'className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8"',
  'className="flex flex-wrap justify-center gap-6 sm:gap-8 max-w-6xl mx-auto"'
);

// Wrap CategoryCard in a sized div
content = content.replace(
  '<CategoryCard key={cat.id} cat={cat} />',
  '<div key={cat.id} className="w-full sm:w-[calc(50%-1.5rem)] md:w-[calc(33.333%-1.5rem)] lg:w-[220px] xl:w-[240px]">\n              <CategoryCard cat={cat} />\n            </div>'
);

// Note: `key={cat.id}` is now on the wrapper div, so remove it from CategoryCard
content = content.replace(
  '<div key={cat.id} className="w-full sm:w-[calc(50%-1.5rem)] md:w-[calc(33.333%-1.5rem)] lg:w-[220px] xl:w-[240px]">\n              <CategoryCard key={cat.id} cat={cat} />',
  '<div key={cat.id} className="w-full sm:w-[calc(50%-1.5rem)] md:w-[calc(33.333%-1.5rem)] lg:w-[220px] xl:w-[240px]">\n              <CategoryCard cat={cat} />'
);

fs.writeFileSync('src/components/sections/ShopByCategory.jsx', content);
