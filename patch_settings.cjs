const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Settings.jsx', 'utf8');

const oldState = `const [settings, setSettings] = useState({
    adminUsername: '',
    adminPassword: '',
    cloudinaryCloudName: '',
    cloudinaryUploadPreset: ''
  });`;

const newState = `const [settings, setSettings] = useState({
    adminUsername: '',
    adminPassword: '',
    cloudinaryCloudName: '',
    cloudinaryUploadPreset: '',
    shiprocketEmail: '',
    shiprocketPassword: ''
  });`;

content = content.replace(oldState, newState);

const oldJSX = `{/* Database / Storage Backup Settings */}`;

const newJSX = `{/* Shiprocket Integration */}
          <div>
            <h3 className="text-lg font-bold text-[#2D0B0C] mb-4 flex items-center gap-2 border-b pb-2">
              <span className="w-8 h-8 rounded-full bg-[#8D1B1C]/10 flex items-center justify-center">
                <Truck className="w-4 h-4 text-[#8D1B1C]" />
              </span>
              Shiprocket API Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#5C534E] mb-1 uppercase tracking-wider">Shiprocket Email</label>
                <input
                  type="email"
                  name="shiprocketEmail"
                  value={settings.shiprocketEmail}
                  onChange={handleChange}
                  className="w-full border border-[#E8DDD0] p-3 rounded-sm bg-[#FAF6F0] focus:border-[#8D1B1C] focus:ring-0 outline-none"
                  placeholder="Enter Shiprocket Login Email"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#5C534E] mb-1 uppercase tracking-wider">Shiprocket Password</label>
                <input
                  type="password"
                  name="shiprocketPassword"
                  value={settings.shiprocketPassword}
                  onChange={handleChange}
                  className="w-full border border-[#E8DDD0] p-3 rounded-sm bg-[#FAF6F0] focus:border-[#8D1B1C] focus:ring-0 outline-none"
                  placeholder="Enter Shiprocket Password"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Required for creating shipments directly from the Orders panel.</p>
          </div>

          {/* Database / Storage Backup Settings */}`;

content = content.replace(oldJSX, newJSX);

fs.writeFileSync('src/pages/Admin/Settings.jsx', content);
