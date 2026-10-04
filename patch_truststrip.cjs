const fs = require('fs');
let content = fs.readFileSync('src/components/sections/TrustStatsStrip.jsx', 'utf8');

content = content.replace(
  'grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-[#E6B747]/20',
  'grid grid-cols-2 md:grid-cols-5 gap-y-8 gap-x-2 md:gap-4 md:divide-x divide-[#E6B747]/20'
);

content = content.replace(
  /} \${index === 1 ? 'pt-4 sm:pt-0' : ''}/g,
  '} ${index >= 2 ? "mt-2" : ""}'
);

content = content.replace(
  'font-serif text-lg md:text-xl',
  'font-serif text-base md:text-xl'
);

content = content.replace(
  'font-sans text-[10px] md:text-[11px]',
  'font-sans text-[8px] md:text-[11px]'
);

fs.writeFileSync('src/components/sections/TrustStatsStrip.jsx', content);
