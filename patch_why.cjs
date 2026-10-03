const fs = require('fs');
let content = fs.readFileSync('src/components/sections/WhyChoose.jsx', 'utf8');

// Replace imports and hooks
content = content.replace(
  "import { whyChoose } from '../../data/homeData';",
  "import { whyChoose } from '../../data/homeData';\nimport { getBlocks } from '../../services/db';\nimport { useState, useEffect } from 'react';"
);

content = content.replace(
  "export default function WhyChoose() {",
  "export default function WhyChoose() {\n  const [config, setConfig] = useState(null);\n  useEffect(() => {\n    setConfig(getBlocks().whyChoose || { enabled: true });\n  }, []);\n\n  if (!config || !config.enabled) return null;\n"
);

content = content.replace(
  "Our Promise",
  "{config.subtitle || 'Our Promise'}"
);
content = content.replace(
  "Why Choose Prabhukul",
  "{config.heading || 'Why Choose Prabhukul'}"
);

fs.writeFileSync('src/components/sections/WhyChoose.jsx', content);
