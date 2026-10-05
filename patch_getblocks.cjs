const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

const replacement = `export function getBlocks() {
  const blocks = getHomeData().blocks || {};
  
  // Inject missing socialFeed if it doesn't exist
  if (!blocks.socialFeed) {
    blocks.socialFeed = { 
      enabled: true, 
      heading: "As Seen on Social", 
      video1: "", video2: "", video3: "", video4: "",
      link1: "https://www.instagram.com/reel/DdRETySxZyO/",
      link2: "https://www.instagram.com/reel/DdbcXejsuh8/",
      link3: "https://www.instagram.com/reel/DdBr1BetsqC/",
      link4: "https://www.instagram.com/reel/Ddq4SgvOKL8/"
    };
  }

  // Define default order
  const defaultOrder = [
    'hero', 'trustStatsStrip', 'shopByCategory', 'bestSellers', 
    'brandStory', 'whyChoose', 'hingBenefits', 'ingredientsQuality',
    'manufacturingProcess', 'testimonials', 'certifications',
    'faqs', 'blogs', 'contactPreview', 'socialFeed', 'newsletter'
  ];

  if (!blocks.layoutOrder) {
    blocks.layoutOrder = defaultOrder;
  } else {
    // Add any missing items to layoutOrder
    defaultOrder.forEach(key => {
      if (!blocks.layoutOrder.includes(key)) {
        blocks.layoutOrder.push(key);
      }
    });
  }
  
  return blocks;
}`;

content = content.replace(/export function getBlocks\(\) {[\s\S]*?return getHomeData\(\).blocks \|\| {};\n}/, replacement);
fs.writeFileSync('src/services/db.js', content);
