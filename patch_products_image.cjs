const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Products.jsx', 'utf8');

const startStr = '<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Product Image *</label>';
const endStr = '<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Short Description</label>';

if (content.includes(startStr) && content.includes(endStr)) {
  const startIdx = content.indexOf(startStr);
  const endIdx = content.indexOf(endStr);
  
  const blockToReplace = content.substring(startIdx, endIdx);
  
  const newBlock = `<label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Product Image *</label>
                  <ImageUploadInput value={formFields.image} onChange={(val) => setFormFields({ ...formFields, image: val })} />
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  `;
                  
  content = content.replace(blockToReplace, newBlock);
  fs.writeFileSync('src/pages/Admin/Products.jsx', content);
  console.log('Replaced Products');
}
