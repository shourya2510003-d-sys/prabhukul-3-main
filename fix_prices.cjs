const fs = require('fs');

function fix(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');
  content = content.replace(
    /₹\{product\.price\}\.00/,
    'From ₹{product.price}'
  );
  fs.writeFileSync(filepath, content);
}

fix('src/pages/Shop/index.jsx');
fix('src/components/sections/PopularHings.jsx');
