import fs from 'fs';

const productsRaw = [
  // PREMIUM HING GOLI (PELLETS)
  { title: "Premium Hing Goli (Pellets) 10 GM", price: 20, category: "Hing", rating: 4.8, imgType: "hing" },
  { title: "Premium Hing Goli (Pellets) 20 GM", price: 35, category: "Hing", rating: 4.8, imgType: "hing" },
  { title: "Premium Hing Goli (Pellets) 50 GM", price: 85, category: "Hing", rating: 4.9, imgType: "hing", isFeatured: true },
  { title: "Premium Hing Goli (Pellets) 100 GM", price: 165, category: "Hing", rating: 4.9, imgType: "hing" },

  // LOCAL HING (GRANULAR / POWDER)
  { title: "Local Hing (Granular/Powder) 5 GM", price: 10, category: "Hing", rating: 4.6, imgType: "hing" },
  { title: "Local Hing (Granular/Powder) 10 GM", price: 20, category: "Hing", rating: 4.6, imgType: "hing" },
  { title: "Local Hing (Granular/Powder) 25 GM", price: 45, category: "Hing", rating: 4.7, imgType: "hing" },
  { title: "Local Hing (Granular/Powder) 50 GM", price: 85, category: "Hing", rating: 4.7, imgType: "hing" },

  // SELECT HING (GRANULAR / POWDER)
  { title: "Select Hing (Granular/Powder) 25 GM", price: 120, category: "Hing", rating: 4.8, imgType: "hing" },
  { title: "Select Hing (Granular/Powder) 50 GM", price: 230, category: "Hing", rating: 4.8, imgType: "hing" },
  { title: "Select Hing (Granular/Powder) 100 GM", price: 430, category: "Hing", rating: 4.9, imgType: "hing", isFeatured: true },

  // COMPOUND HING POWDER
  { title: "Compound Hing Powder 10 GM", price: 35, category: "Hing", rating: 4.8, imgType: "hing" },
  { title: "Compound Hing Powder 25 GM", price: 85, category: "Hing", rating: 4.8, imgType: "hing" },

  // SUPER COMPOUND HING POWDER
  { title: "Super Compound Hing Powder 10 GM", price: 72, category: "Hing", rating: 4.9, imgType: "superHing" },

  // SPECIAL COMPOUND HING POWDER
  { title: "Special Compound Hing Powder 10 GM", price: 152, category: "Hing", rating: 4.9, imgType: "hing" },
  { title: "Special Compound Hing Powder 25 GM", price: 370, category: "Hing", rating: 4.9, imgType: "hing", isFeatured: true },

  // PURE HING DANA
  { title: "Pure Hing Dana 1 GM", price: 40, category: "Hing", rating: 4.9, imgType: "hing" },
  { title: "Pure Hing Dana 2 GM", price: 80, category: "Hing", rating: 4.9, imgType: "hing" },
  { title: "Pure Hing Dana 5 GM", price: 200, category: "Hing", rating: 5.0, imgType: "hing" },
  { title: "Pure Hing Dana 10 GM", price: 400, category: "Hing", rating: 5.0, imgType: "hing" },

  // PRABHUKUL SPECIAL PRODUCTS (Digestives/Candy)
  { title: "Amla Candy 100 GM", price: 100, category: "Digestive", rating: 4.7, imgType: "digestive1" },
  { title: "Masala Aam Papad 100 GM", price: 100, category: "Digestive", rating: 4.8, imgType: "digestive2" },
  { title: "Premium Hing Peda 100 GM", price: 100, category: "Digestive", rating: 4.9, imgType: "digestive3" },
  { title: "Special Pudina Wati 100 GM", price: 100, category: "Digestive", rating: 4.8, imgType: "digestive1" },
  { title: "Special Candy 100 GM", price: 100, category: "Digestive", rating: 4.6, imgType: "digestive2" },
  { title: "Special Pathar Hajam Churan 100 GM", price: 200, category: "Digestive", rating: 4.8, imgType: "digestive3" },
  { title: "Premium Anardana 100 GM", price: 100, category: "Digestive", rating: 4.9, imgType: "digestive1" },
  { title: "Mouth Freshner 100 GM", price: 100, category: "Digestive", rating: 4.7, imgType: "digestive2" },
  { title: "Jeera Wati 100 GM", price: 100, category: "Digestive", rating: 4.8, imgType: "digestive3" },
  { title: "Shodhit Harad 100 GM", price: 100, category: "Digestive", rating: 4.7, imgType: "digestive1" },

  // PRABHUKUL TEA
  { title: "Premium Tea 250 GM", price: 110, category: "Tea", rating: 4.8, imgType: "tea1", isFeatured: true },
  { title: "Diamond Tea 250 GM", price: 160, category: "Tea", rating: 4.9, imgType: "tea2" }
];

const imgMap = {
  hing: "'https://prabhukul.com/wp-content/uploads/2022/10/Hing27-600x744.jpg'",
  superHing: "superCompoundHing",
  digestive1: "'https://prabhukul.com/wp-content/uploads/2025/01/WhatsApp-Image-2025-04-07-at-3.09.58-PM-600x744.jpeg'",
  digestive2: "'https://prabhukul.com/wp-content/uploads/2025/01/20250116_185039-min-600x744.png'",
  digestive3: "'https://prabhukul.com/wp-content/uploads/2025/01/20250116_184431-min-600x744.png'",
  tea1: "'https://prabhukul.com/wp-content/uploads/2024/07/PremiumTea4-600x744.jpg'",
  tea2: "'https://prabhukul.com/wp-content/uploads/2024/07/DiamondTea4-600x744.jpg'"
};

let out = `import superCompoundHing from '../assets/images/super-compound-hing.png';

export const products = [
`;

productsRaw.forEach((p, idx) => {
  out += `  {
    id: ${idx + 1},
    title: '${p.title}',
    price: ${p.price},
    originalPrice: ${Math.floor(p.price * 1.1)},
    category: '${p.category}',
    description: 'Authentic ${p.category.toLowerCase()} from Prabhukul, ensuring pure quality and traditional taste.',
    rating: ${p.rating},
    image: ${imgMap[p.imgType]}${p.isFeatured ? ',\n    isFeatured: true' : ''}
  }${idx < productsRaw.length - 1 ? ',' : ''}
`;
});

out += `];\n`;

fs.writeFileSync('src/data/catalog.js', out);
console.log('Done generating catalog');
