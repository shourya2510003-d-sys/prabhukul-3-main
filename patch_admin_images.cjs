const fs = require('fs');

function patchFile(filepath) {
  if (!fs.existsSync(filepath)) return;
  let content = fs.readFileSync(filepath, 'utf8');

  // Import ImageUploadInput
  if (!content.includes('ImageUploadInput')) {
    content = content.replace(/import React[\s\S]*?;/, '$&\nimport ImageUploadInput from \'../../components/admin/ImageUploadInput\';');
  }

  // Replace standard select/input for image with ImageUploadInput
  // In Banners.jsx, it uses a <select> for image
  const selectImagePattern = /<label className="[^"]*">Image Selector \*<\/label>\s*<select[\s\S]*?<\/select>\s*<div className="mt-3 flex items-center gap-3">[\s\S]*?<\/div>/;
  if (selectImagePattern.test(content)) {
    content = content.replace(selectImagePattern, 
      '<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Image *</label>\n                  <ImageUploadInput value={formFields.image} onChange={(val) => setFormFields({ ...formFields, image: val })} />');
  }

  // In Products.jsx, Blogs.jsx, Categories.jsx it usually uses a plain input for image URL
  const inputImagePattern = /<label className="[^"]*">Image URL \*<\/label>\s*<input[^>]*value=\{formFields\.image\}[^>]*\/>/;
  if (inputImagePattern.test(content)) {
    content = content.replace(inputImagePattern, 
      '<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Image *</label>\n                  <ImageUploadInput value={formFields.image} onChange={(val) => setFormFields({ ...formFields, image: val })} />');
  }

  fs.writeFileSync(filepath, content);
}

patchFile('src/pages/Admin/Banners.jsx');
patchFile('src/pages/Admin/Products.jsx');
patchFile('src/pages/Admin/Categories.jsx');
patchFile('src/pages/Admin/Blogs.jsx');
patchFile('src/pages/Admin/Testimonials.jsx');

console.log('Patched admin files');
