const fs = require('fs');
let content = fs.readFileSync('src/components/sections/ProductReviews.jsx', 'utf8');

const face1 = "'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80'"; // Indian woman portrait
const face2 = "'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80'"; // Man portrait
const face3 = "'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80'"; // Woman portrait

content = content.replace(/portrait: "\/images\/gallery\/20250116_184431\.jpg"/, `portrait: ${face1}`);
content = content.replace(/portrait: "\/images\/gallery\/20250116_184431\.jpg"/, `portrait: ${face2}`);
content = content.replace(/portrait: "\/images\/gallery\/20250116_184431\.jpg"/, `portrait: ${face3}`);

fs.writeFileSync('src/components/sections/ProductReviews.jsx', content);
console.log('Fixed avatars in ProductReviews');
