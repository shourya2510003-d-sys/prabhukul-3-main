const fs = require('fs');
let content = fs.readFileSync('src/components/sections/WhyChoose.jsx', 'utf8');

// Replace padding and spacing on the left side
content = content.replace(
  'className="w-full md:w-1/2 pb-[10vh] pt-4 z-20 relative"',
  'className="w-full md:w-1/2 pb-10 pt-4 z-20 relative"'
);

content = content.replace(
  'className="space-y-[15vh]"',
  'className="space-y-10 md:space-y-12"'
);

// Replace height and sticky positioning on the right side
content = content.replace(
  'className="hidden md:flex w-1/2 h-[60vh] sticky top-[20vh] items-center justify-center z-10 pointer-events-none"',
  'className="hidden md:flex w-1/2 h-fit sticky top-32 items-center justify-center z-10 pointer-events-none"'
);

fs.writeFileSync('src/components/sections/WhyChoose.jsx', content);
