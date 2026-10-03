const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Categories.jsx', 'utf8');

const regex = /<label className="text-\[10px\] uppercase tracking-wider text-\[#5C534E\] font-bold">Image \*<\/label>\s*<ImageUploadInput value=\{formFields\.image\} onChange=\{\(val\) => setFormFields\(\{ \.\.\.formFields, image: val \}\)\} \/>\s*<p className="text-\[10px\] text-gray-500">Preview image matches current selection\.<\/p>\s*<\/div>\s*<\/div>\s*<\/div>/;

if (regex.test(content)) {
  content = content.replace(regex, `<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Image *</label>
                  <ImageUploadInput value={formFields.image} onChange={(val) => setFormFields({ ...formFields, image: val })} />
                </div>
              </div>`);
  fs.writeFileSync('src/pages/Admin/Categories.jsx', content);
  console.log('Fixed Categories');
}
