const fs = require('fs');
let content = fs.readFileSync('src/pages/Product/index.jsx', 'utf8');

const oldContainer = `              <div className="bg-white rounded-sm border border-black/[0.04] shadow-[0_4px_20px_rgba(0,0,0,0.02)] p-12 flex items-center justify-center mb-4 aspect-square">
                <img 
                  src={mainImageUrl} 
                  onError={() => setImageError(true)}
                  alt={product?.title || 'Product Image'} 
                  className="w-full max-w-sm object-contain hover:scale-105 transition-transform duration-500"
                />
              </div>`;

const newContainer = `              <div className="bg-white rounded-sm border border-black/[0.04] shadow-[0_4px_20px_rgba(0,0,0,0.02)] p-4 md:p-6 flex items-center justify-center mb-4 aspect-square">
                <img 
                  src={mainImageUrl} 
                  onError={() => setImageError(true)}
                  alt={product?.title || 'Product Image'} 
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
                />
              </div>`;

content = content.replace(oldContainer, newContainer);
fs.writeFileSync('src/pages/Product/index.jsx', content);
