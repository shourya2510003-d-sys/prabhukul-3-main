const fs = require('fs');
const path = require('path');

const dir = 'src/components/sections';
const files = fs.readdirSync(dir);

files.forEach(file => {
  if (!file.endsWith('.jsx')) return;
  if (file === 'Hero.jsx') return; // Do not lazy load Hero

  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace <img (but avoid duplicates if already present)
  content = content.replace(/<img(?![^>]*loading="lazy")/g, '<img loading="lazy" decoding="async"');
  
  fs.writeFileSync(filePath, content);
});

// Also check src/pages/Shop/index.jsx, etc.
