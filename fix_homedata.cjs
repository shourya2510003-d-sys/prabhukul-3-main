const fs = require('fs');

let content = fs.readFileSync('src/data/homeData.js', 'utf8');

// Shop by Category images
content = content.replace(/'https:\/\/prabhukul\.com\/wp-content\/uploads\/2022\/10\/Hing24-600x744\.jpg'/g, "'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=800'"); // Hing
content = content.replace(/'https:\/\/prabhukul\.com\/wp-content\/uploads\/2025\/01\/WhatsApp-Image-2025-04-07-at-3\.09\.58-PM-600x744\.jpeg'/g, "'https://images.unsplash.com/photo-1615486171448-ce88f913d100?q=80&w=800'"); // Digestives
content = content.replace(/'https:\/\/prabhukul\.com\/wp-content\/uploads\/2024\/07\/DiamondTea4-600x744\.jpg'/g, "'https://images.unsplash.com/photo-1576092762791-2559560f4eb0?q=80&w=800'"); // Tea
content = content.replace(/'https:\/\/prabhukul\.com\/wp-content\/uploads\/2022\/10\/Hing31-600x744\.jpg'/g, "'https://images.unsplash.com/photo-1611162458324-aae4944122cb?q=80&w=800'"); // Hing Dana
content = content.replace(/'https:\/\/prabhukul\.com\/wp-content\/uploads\/2023\/05\/compound4-600x744\.jpg'/g, "'https://images.unsplash.com/photo-1596645511394-c1464656112f?q=80&w=800'"); // All Products

// Popular Hings
content = content.replace(/'https:\/\/prabhukul\.com\/wp-content\/uploads\/2023\/05\/Hing13-600x744\.jpg'/g, "'https://images.unsplash.com/photo-1559815155-7ec24a682136?q=80&w=600'");
content = content.replace(/'https:\/\/prabhukul\.com\/wp-content\/uploads\/2024\/07\/PremiumTea4-600x744\.jpg'/g, "'https://images.unsplash.com/photo-1555196168-912f293998b3?q=80&w=600'");

fs.writeFileSync('src/data/homeData.js', content);
console.log('Fixed homeData.js');
