import fs from 'fs';
import path from 'path';

// Read the built catalog and SEO data
import { products } from './src/data/catalog.js';
const seoData = JSON.parse(fs.readFileSync('./src/data/seoData.json', 'utf-8'));

const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ' ');

const missing = [];

products.forEach(p => {
  const title = p.title;
  const titleWords = clean(title).split(' ').filter(x => x);
  
  let bestExactMatch = null;
  let bestExactScore = 0;
  
  for (const key of Object.keys(seoData)) {
    const keyWords = clean(key).split(' ').filter(x => x);
    let score = 0;
    titleWords.forEach(w => { if(keyWords.includes(w)) score++; });
    
    const titleWeightMatch = title.match(/(\d+)\s*G/i);
    const keyWeightMatch = key.match(/(\d+)\s*G/i);
    const titleWeight = titleWeightMatch ? titleWeightMatch[1] : '';
    const keyWeight = keyWeightMatch ? keyWeightMatch[1] : '';
    
    // We only care about EXACT weight matches for this report
    if (titleWeight && keyWeight && titleWeight === keyWeight) {
       if (score > bestExactScore) { bestExactScore = score; bestExactMatch = key; }
    }
  }
  
  if (bestExactScore <= 2) {
      missing.push(p.title);
  }
});

fs.writeFileSync('missing_seo_report.txt', missing.join('\n'));
console.log('Total missing variants:', missing.length);
