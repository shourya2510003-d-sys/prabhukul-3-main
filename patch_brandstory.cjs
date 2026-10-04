const fs = require('fs');
let content = fs.readFileSync('src/components/sections/BrandStory.jsx', 'utf8');

const oldImageRender = `          {/* Right image */}
          <div className="relative flex justify-center lg:justify-end border border-[#D4A64A]/30 p-2 bg-white/90 shadow-md">
            <img
              src={config.image || productImg}
              alt="Prabhukul Hing Products"
              className="w-full max-w-lg max-h-[420px] object-contain"
            />
          </div>`;

const newImageRender = `          {/* Right image */}
          <div className="relative flex justify-center w-full h-[300px] md:h-[420px] rounded-xl overflow-hidden shadow-lg border border-black/5">
            <img
              src={config.image || productImg}
              alt="Prabhukul Hing Products"
              className="w-full h-full object-cover"
            />
          </div>`;

content = content.replace(oldImageRender, newImageRender);
fs.writeFileSync('src/components/sections/BrandStory.jsx', content);
