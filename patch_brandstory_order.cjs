const fs = require('fs');
let content = fs.readFileSync('src/components/sections/BrandStory.jsx', 'utf8');

const textBlockStart = '          {/* Left Text Block */}';
const imageBlockStart = '          {/* Right image */}';
const sectionEnd = '        </div>\n      </div>\n    </section>';

const idxImg = content.indexOf(imageBlockStart);
const idxText = content.indexOf(textBlockStart);
const idxEnd = content.indexOf(sectionEnd);

if (idxImg < idxText) {
  // It is currently swapped in DOM (Image first, Text second).
  const imageBlock = content.substring(idxImg, idxText);
  const textBlock = content.substring(idxText, idxEnd);
  
  // Revert the swap
  content = content.substring(0, idxImg) + textBlock + imageBlock + content.substring(idxEnd);
}

// Now apply CSS order classes
content = content.replace(
  '          {/* Left Text Block */}\n          <div className="space-y-6">',
  '          {/* Left Text Block */}\n          <div className="space-y-6 order-1 lg:order-2">'
);

content = content.replace(
  '          {/* Right image */}\n          <div className="relative flex justify-center w-full h-[300px] md:h-[420px] rounded-xl overflow-hidden shadow-lg border border-black/5">',
  '          {/* Right image */}\n          <div className="relative flex justify-center w-full h-[300px] md:h-[420px] rounded-xl overflow-hidden shadow-lg border border-black/5 order-2 lg:order-1 mt-6 lg:mt-0">'
);

fs.writeFileSync('src/components/sections/BrandStory.jsx', content);
