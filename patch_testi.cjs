const fs = require('fs');

let content = fs.readFileSync('src/pages/Admin/Testimonials.jsx', 'utf8');
const regex = /<label className="[^"]*">Avatar Image Selector<\/label>\s*<select[\s\S]*?<\/select>/;

if (regex.test(content)) {
  content = content.replace(regex, `<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Avatar Image</label>
                  <ImageUploadInput value={formFields.image} onChange={(val) => setFormFields({ ...formFields, image: val })} />`);
  fs.writeFileSync('src/pages/Admin/Testimonials.jsx', content);
  console.log('Patched Testimonials');
}
