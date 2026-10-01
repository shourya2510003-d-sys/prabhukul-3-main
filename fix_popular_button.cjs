const fs = require('fs');
let content = fs.readFileSync('src/components/sections/PopularHings.jsx', 'utf8');

content = content.replace(
  /<button \n            className="w-8.5 h-8.5 bg-\[#163728\][\s\S]*?<\/button>/,
  `<Link 
            to={\`/product/\${product.id}\`}
            className="w-8.5 h-8.5 bg-[#163728] hover:bg-[#0C1C12] text-white rounded-full flex items-center justify-center transition-all duration-[220ms] ease-in-out hover:scale-105 active:scale-95 shadow-sm shrink-0" 
            title="Select Options"
            aria-label="Select Options"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
          </Link>`
);

fs.writeFileSync('src/components/sections/PopularHings.jsx', content);
console.log('Fixed PopularHings button');
