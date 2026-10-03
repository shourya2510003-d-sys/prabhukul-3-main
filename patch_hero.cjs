const fs = require('fs');
let content = fs.readFileSync('src/components/sections/Hero.jsx', 'utf8');

// Import getBlocks and React hooks
content = content.replace(
  "import React from 'react';",
  "import React, { useState, useEffect } from 'react';\nimport { getBlocks } from '../../services/db';"
);

// Add hooks
content = content.replace(
  "export default function Hero() {",
  "export default function Hero() {\n  const [config, setConfig] = useState(null);\n  useEffect(() => {\n    setConfig(getBlocks().hero || { enabled: true });\n  }, []);\n\n  if (!config || !config.enabled) return null;\n"
);

// Replace hardcoded strings
content = content.replace(/Pure Taste.<br \/>Timeless Tradition./g, '{config.heading || "Pure Taste. Timeless Tradition."}');
content = content.replace(
  /Prabhukul brings you the finest quality asafoetida and spices,\s*crafted with care and trusted for generations\./g, 
  '{config.subtitle || "Prabhukul brings you the finest quality asafoetida and spices, crafted with care and trusted for generations."}'
);
content = content.replace(/Shop Now/g, '{config.ctaText || "Shop Now"}');
content = content.replace(/href="\/shop"/g, 'href={config.ctaLink || "/shop"}');
content = content.replace(/src=\{heroBannerImg\}/g, 'src={config.image || heroBannerImg}');

fs.writeFileSync('src/components/sections/Hero.jsx', content);
console.log('Patched Hero.jsx');
