import fs from 'fs';

const catalogLines = fs.readFileSync('src/data/catalog.js', 'utf-8').split('\n');
const seoData = JSON.parse(fs.readFileSync('src/data/seoData.json', 'utf-8'));

const catalogTitles = [];
catalogLines.forEach(l => {
    const m = l.match(/title:\s*'([^']+)'/);
    if (m) catalogTitles.push(m[1]);
});

const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ' ');

const missing = [];

catalogTitles.forEach(title => {
  const titleWords = clean(title).split(' ').filter(x => x);
  let hasExactMatch = false;
  
  for (const key of Object.keys(seoData)) {
    const keyWords = clean(key).split(' ').filter(x => x);
    let score = 0;
    titleWords.forEach(w => { if(keyWords.includes(w)) score++; });
    
    const titleWeightMatch = title.match(/(\d+)\s*G/i);
    const keyWeightMatch = key.match(/(\d+)\s*G/i);
    const titleWeight = titleWeightMatch ? titleWeightMatch[1] : '';
    const keyWeight = keyWeightMatch ? keyWeightMatch[1] : '';
    
    // We only care about EXACT weight matches for this report
    if (titleWeight && keyWeight && titleWeight === keyWeight && score > 2) {
       hasExactMatch = true;
       break;
    }
  }
  
  if (!hasExactMatch) {
      missing.push(title);
  }
});

let report = "### SEO Files Missing for the Following Products & Variants\n\n";

// Group by base product
const groups = {};
missing.forEach(t => {
    const base = t.replace(/\s*\d+\s*[gG][mM].*/, '').trim();
    const weightMatch = t.match(/(\d+\s*[gG][mM])/i);
    const weight = weightMatch ? weightMatch[1].toUpperCase() : 'Standard';
    if (!groups[base]) groups[base] = [];
    groups[base].push(weight);
});

for (const [base, weights] of Object.entries(groups)) {
    report += `- **${base}**: ${weights.join(', ')}\n`;
}

fs.writeFileSync('missing_seo_report.md', report);
console.log(report);
