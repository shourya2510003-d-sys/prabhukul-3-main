const fs = require('fs');
let content = fs.readFileSync('src/pages/Shop/index.jsx', 'utf8');

// 1. Change import
content = content.replace(
  "import shopBannerImg from '../../assets/images/hero-slide-5.jpg';",
  "import shopBannerImg from '../../assets/images/shop-banner-new.png';"
);

// 2. Change the banner JSX
const oldBanner = `      {/* Shop Page Banner */}
      <div className="shop-banner">
        <img 
          src={shopBannerImg} 
          alt="Prabhukul Shop Banner" 
        />
      </div>`;

const newBanner = `      {/* Shop Page Banner */}
      <div className="w-full h-[250px] sm:h-[350px] md:h-[400px] lg:h-[450px] relative overflow-hidden bg-[#2D0B0C]">
        <img 
          src={shopBannerImg} 
          alt="Prabhukul Shop Banner" 
          className="w-full h-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8 md:p-12">
          <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-wider uppercase mb-2">Our Collection</h1>
          <p className="text-[#E6B747] text-sm md:text-base tracking-widest uppercase font-medium">Authentic Hathras Hing & Spices</p>
        </div>
      </div>`;

content = content.replace(oldBanner, newBanner);
fs.writeFileSync('src/pages/Shop/index.jsx', content);
