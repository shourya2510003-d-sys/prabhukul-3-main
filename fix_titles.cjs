const fs = require('fs');

function fix(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');
  content = content.replace(/>\s*\{product\.title\}\s*<\/h3>/g, '>\n            {baseTitle}\n          </h3>');
  
  // also let's change "Starting at" for price
  content = content.replace(/<span className="text-\[16px\] font-bold text-\[#C79C47\]">[\s\S]*?₹\{product\.price\}\.00[\s\S]*?<\/span>/, 
    '<span className="text-[16px] font-bold text-[#C79C47]">\n              Starting ₹{product.price}\n            </span>');
  
  fs.writeFileSync(filepath, content);
}

fix('src/pages/Shop/index.jsx');
fix('src/components/sections/PopularHings.jsx');
