const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Homepage.jsx', 'utf8');

// Import ImageUploadInput
if (!content.includes('ImageUploadInput')) {
  content = content.replace(
    /import { getHomeData, saveHomeData, getMedia } from '\.\.\/\.\.\/services\/db';/,
    "import { getHomeData, saveHomeData, getMedia } from '../../services/db';\nimport ImageUploadInput from '../../components/admin/ImageUploadInput';"
  );
}

// Update sectionsList to include images and textareas
content = content.replace(
  /{ key: 'hero', name: 'Hero Slides Banner', fields: \[.*?\] },/,
  "{ key: 'hero', name: 'Hero Slides Banner', fields: [{ name: 'heading', label: 'Slide Heading Title', type: 'textarea' }, { name: 'subtitle', label: 'Slide Subtitle description', type: 'textarea' }, { name: 'image', label: 'Banner Image', type: 'image' }, { name: 'ctaText', label: 'Button Text', type: 'text' }, { name: 'ctaLink', label: 'Button Link', type: 'text' }] },"
);
content = content.replace(
  /{ key: 'brandStory', name: 'About Preview \(Brand Story\)', fields: \[.*?\] },/,
  "{ key: 'brandStory', name: 'About Preview (Brand Story)', fields: [{ name: 'heading', label: 'Story Header', type: 'text' }, { name: 'subtitle', label: 'Story Label', type: 'text' }, { name: 'image', label: 'Side Image', type: 'image' }] },"
);
content = content.replace(
  /{ key: 'whyChoose', name: 'Why Choose Us', fields: \[.*?\] },/,
  "{ key: 'whyChoose', name: 'Why Choose Us', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }, { name: 'image', label: 'Side Image', type: 'image' }] },"
);
content = content.replace(
  /{ key: 'hingBenefits', name: 'Benefits of Hing Grid', fields: \[.*?\] },/,
  "{ key: 'hingBenefits', name: 'Benefits of Hing Grid', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }, { name: 'image', label: 'Side Image', type: 'image' }] },"
);

// Replace field renderer
const oldRenderer = /<input\s*type="text"\s*value=\{blockState\[f\.name\] \|\| ''\}\s*onChange=\{\(e\) => handleFieldChange\(sec\.key, f\.name, e\.target\.value\)\}\s*className="w-full border border-\[#D4A64A\]\/30 bg-white px-3\.5 py-2\.5 text-\[12px\] text-\[#2D0B0C\] placeholder-\[#9E9087\] focus:outline-none focus:border-\[#3E0F12\] rounded-sm transition-colors"\s*\/>/;

const newRenderer = `{f.type === 'image' ? (
                          <ImageUploadInput
                            value={blockState[f.name] || ''}
                            onChange={(val) => handleFieldChange(sec.key, f.name, val)}
                          />
                        ) : f.type === 'textarea' ? (
                          <textarea
                            value={blockState[f.name] || ''}
                            onChange={(e) => handleFieldChange(sec.key, f.name, e.target.value)}
                            className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2.5 text-[12px] text-[#2D0B0C] placeholder-[#9E9087] focus:outline-none focus:border-[#3E0F12] rounded-sm transition-colors"
                            rows={3}
                          />
                        ) : (
                          <input
                            type="text"
                            value={blockState[f.name] || ''}
                            onChange={(e) => handleFieldChange(sec.key, f.name, e.target.value)}
                            className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2.5 text-[12px] text-[#2D0B0C] placeholder-[#9E9087] focus:outline-none focus:border-[#3E0F12] rounded-sm transition-colors"
                          />
                        )}`;

content = content.replace(oldRenderer, newRenderer);

fs.writeFileSync('src/pages/Admin/Homepage.jsx', content);
console.log('Patched Admin/Homepage.jsx');
