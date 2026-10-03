const fs = require('fs');
let content = fs.readFileSync('src/pages/Product/index.jsx', 'utf8');

// Main Image Container
content = content.replace(
  'className="bg-white rounded-sm border border-[#E5DFD5] p-12 flex items-center justify-center mb-4 aspect-square"',
  'className="bg-white rounded-sm border border-black/[0.04] shadow-[0_4px_20px_rgba(0,0,0,0.02)] p-12 flex items-center justify-center mb-4 aspect-square"'
);

// Thumbnails
content = content.replace(
  'className={`w-24 h-24 border ${num === 1 ? \'border-[#8D1B1C]\' : \'border-[#E5DFD5] opacity-60\'} bg-white p-2 flex items-center justify-center cursor-pointer hover:opacity-100 transition-opacity`}',
  'className={`w-24 h-24 border ${num === 1 ? \'border-[#8D1B1C]/40 ring-1 ring-[#8D1B1C]/10\' : \'border-black/[0.04] opacity-70\'} bg-white shadow-[0_2px_8px_rgba(0,0,0,0.02)] p-2 flex items-center justify-center cursor-pointer hover:opacity-100 transition-all`}'
);

// Related Products
content = content.replace(
  'className="bg-white border border-[#E5DFD5] p-6 aspect-square flex items-center justify-center mb-4 relative overflow-hidden"',
  'className="bg-white border border-black/[0.04] shadow-[0_4px_15px_rgba(0,0,0,0.02)] p-6 aspect-square flex items-center justify-center mb-4 relative overflow-hidden"'
);

// Quick Facts / Product Details block
content = content.replace(
  'className="bg-white border border-[#E5DFD5] p-6 rounded-sm"',
  'className="bg-white border border-black/[0.04] shadow-sm p-6 rounded-sm"'
);

// Review Cards
content = content.replace(
  'className="bg-white border border-[#E5DFD5] p-6 rounded-sm"',
  'className="bg-white border border-black/[0.04] shadow-sm p-6 rounded-sm"'
);


fs.writeFileSync('src/pages/Product/index.jsx', content);
