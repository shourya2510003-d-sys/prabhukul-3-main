const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Settings.jsx', 'utf8');

const oldSettingsBlock = `            {/* Global Meta Info */}
            <div className="space-y-4">
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">Site Configuration</h3>`;

const newSettingsBlock = `            {/* Cloudinary Integration */}
            <div className="space-y-4">
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">Cloudinary Video Upload</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Cloud Name</label>
                <input
                  type="text"
                  placeholder="e.g. dxyz123"
                  value={settings.cloudinaryCloudName || ''}
                  onChange={(e) => handleFieldChange('cloudinaryCloudName', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Upload Preset (Unsigned)</label>
                <input
                  type="text"
                  placeholder="e.g. prabhukul_preset"
                  value={settings.cloudinaryUploadPreset || ''}
                  onChange={(e) => handleFieldChange('cloudinaryUploadPreset', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>
            </div>

            {/* Global Meta Info */}
            <div className="space-y-4">
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">Site Configuration</h3>`;

content = content.replace(oldSettingsBlock, newSettingsBlock);

// We need to change the grid to allow 3 sections (Admin, Cloudinary, Site Config). 
// The grid is currently grid-cols-1 md:grid-cols-2. I'll make it grid-cols-1 lg:grid-cols-3
content = content.replace('className="grid grid-cols-1 md:grid-cols-2 gap-6"', 'className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8"');

fs.writeFileSync('src/pages/Admin/Settings.jsx', content);
