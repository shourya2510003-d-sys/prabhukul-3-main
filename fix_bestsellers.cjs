const fs = require('fs');

let content = fs.readFileSync('src/components/sections/BestSellers.jsx', 'utf8');

// Insert imports at the top
const imports = `import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { getBlocks } from '../../services/db';

import bgImage from '../../assets/images/about-hing-2.jpg';
import product1 from '../../assets/images/super-compound-hing.png';
import product2 from '../../assets/images/product-ideal-box.jpg';
import product3 from '../../assets/images/product-select-goli.jpg';
`;

content = content.replace(/import React.*?from '\.\.\/\.\.\/services\/db';/s, imports);

// Now replace the 4 occurrences of src="/images/gallery/20250116_184410.jpg"
content = content.replace(/src="\/images\/gallery\/20250116_184410\.jpg"/, 'src={bgImage}');
content = content.replace(/src="\/images\/gallery\/20250116_184410\.jpg"/, 'src={product1}');
content = content.replace(/src="\/images\/gallery\/20250116_184410\.jpg"/, 'src={product2}');
content = content.replace(/src="\/images\/gallery\/20250116_184410\.jpg"/, 'src={product3}');

fs.writeFileSync('src/components/sections/BestSellers.jsx', content);
console.log('Fixed BestSellers.jsx');
