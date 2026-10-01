const fs = require('fs');

function formatFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // Add baseName logic if not present
  if (!content.includes('const baseTitle = product.title.replace')) {
    content = content.replace(
      /const stars = Math.round\(product.rating \|\| 5\);/,
      `const stars = Math.round(product.rating || 5);\n  const baseTitle = product.title.replace(/\\s*\\d+\\s*[gG]m?.*/i, '').trim();`
    );
  }

  // Replace {product.title} with {baseTitle} in the h3
  content = content.replace(
    /<h3 className="font-serif text-\[15px\] leading-snug font-bold text-\[#2D0B0C\] group-hover:text-\[#163728\] transition-colors duration-\[220ms\] ease-in-out line-clamp-2">[\s\S]*?\{product\.title\}[\s\S]*?<\/h3>/,
    `<h3 className="font-serif text-[15px] leading-snug font-bold text-[#2D0B0C] group-hover:text-[#163728] transition-colors duration-[220ms] ease-in-out line-clamp-2">\n            {baseTitle}\n          </h3>`
  );

  fs.writeFileSync(filepath, content);
}

formatFile('src/pages/Shop/index.jsx');
formatFile('src/components/sections/PopularHings.jsx');
console.log('Formatted titles in ProductCards');
