import fs from 'fs';
import path from 'path';

const __dirname = path.resolve();
const galleryDir = path.join(__dirname, 'public/images/gallery');
const files = fs.readdirSync(galleryDir).filter(f => /\.(png|jpe?g|webp|gif)$/i.test(f));

const mediaItems = files.map((file, idx) => {
  const stat = fs.statSync(path.join(galleryDir, file));
  return {
    id: `gallery_${idx}`,
    name: file,
    url: `/images/gallery/${file}`,
    type: `image/${path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg')}`,
    size: (stat.size / 1024).toFixed(2) + ' KB',
    alt: file.replace(/\.[^/.]+$/, "")
  };
});

const fileContent = `export const galleryMedia = ${JSON.stringify(mediaItems, null, 2)};\n`;
fs.writeFileSync(path.join(__dirname, 'src/data/galleryData.js'), fileContent);
console.log('Created src/data/galleryData.js with ' + mediaItems.length + ' images.');
