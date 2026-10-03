const fs = require('fs');

function patch(filepath, labelName) {
  let content = fs.readFileSync(filepath, 'utf8');
  
  const regex = new RegExp(`<label className="[^"]*">${labelName}<\/label>\\s*<select[\\s\\S]*?<\\/select>\\s*<div[\\s\\S]*?<img[\\s\\S]*?<\\/div>`);
  
  if (regex.test(content)) {
    content = content.replace(regex, `<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">${labelName}</label>\n                  <ImageUploadInput value={formFields.image} onChange={(val) => setFormFields({ ...formFields, image: val })} />`);
    fs.writeFileSync(filepath, content);
    console.log('Patched ' + filepath);
  } else {
    // try input pattern
    const regex2 = new RegExp(`<label className="[^"]*">${labelName}<\/label>\\s*<div[\\s\\S]*?<input[^>]*value=\\{formFields\\.image\\}[\\s\\S]*?<\\/div>\\s*<\\/div>`);
    if (regex2.test(content)) {
       content = content.replace(regex2, `<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">${labelName}</label>\n                  <ImageUploadInput value={formFields.image} onChange={(val) => setFormFields({ ...formFields, image: val })} />`);
       fs.writeFileSync(filepath, content);
       console.log('Patched ' + filepath);
    }
  }
}

patch('src/pages/Admin/Blogs.jsx', 'Featured Image');
patch('src/pages/Admin/Testimonials.jsx', 'Reviewer Image');
patch('src/pages/Admin/Categories.jsx', 'Category Image');
