const fs = require('fs');
let content = fs.readFileSync('src/components/sections/BrandStory.jsx', 'utf8');

const textBlockStart = '          {/* Left Text Block */}';
const imageBlockStart = '          {/* Right image */}';
const sectionEnd = '        </div>\n      </div>\n    </section>';

const idxText = content.indexOf(textBlockStart);
const idxImg = content.indexOf(imageBlockStart);
const idxEnd = content.indexOf(sectionEnd);

if(idxText !== -1 && idxImg !== -1 && idxEnd !== -1) {
  const textBlock = content.substring(idxText, idxImg);
  const imageBlock = content.substring(idxImg, idxEnd);
  
  // Swap them
  const newContent = content.substring(0, idxText) + imageBlock + textBlock + content.substring(idxEnd);
  fs.writeFileSync('src/components/sections/BrandStory.jsx', newContent);
}
