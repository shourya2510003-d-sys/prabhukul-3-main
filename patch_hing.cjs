const fs = require('fs');
let content = fs.readFileSync('src/components/sections/HingBenefits.jsx', 'utf8');

content = content.replace(
  "import { hingBenefits } from '../../data/homeData';",
  "import { hingBenefits } from '../../data/homeData';\nimport { getBlocks } from '../../services/db';\nimport { useState, useEffect } from 'react';"
);

content = content.replace(
  "export default function HingBenefits() {",
  "export default function HingBenefits() {\n  const [config, setConfig] = useState(null);\n  useEffect(() => {\n    setConfig(getBlocks().hingBenefits || { enabled: true });\n  }, []);\n\n  if (!config || !config.enabled) return null;\n"
);

content = content.replace(
  ">The Spice Science</p>",
  ">{config.subtitle || 'The Spice Science'}</p>"
);

content = content.replace(
  ">Benefits of Hing</h2",
  ">{config.heading || 'Benefits of Hing'}</h2"
);

content = content.replace(
  /Benefits of Hing\n\s*<\/h2>/,
  "{config.heading || 'Benefits of Hing'}\n              </h2>"
);


// Replace the image
content = content.replace(
  /src=\{benefitsImg\}/g,
  "src={config.image || benefitsImg}"
);

fs.writeFileSync('src/components/sections/HingBenefits.jsx', content);
