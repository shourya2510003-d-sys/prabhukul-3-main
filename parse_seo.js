import fs from 'fs';
import path from 'path';

const folder = '/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/Seo Product file';
const files = fs.readdirSync(folder).filter(f => f.endsWith('.txt'));

const seoData = {};

files.forEach(f => {
  const content = fs.readFileSync(path.join(folder, f), 'utf-8');
  
  const lines = content.split('\n').map(l => l.trim());
  let title = lines[1] || '';
  if (title.includes(' | ')) {
    title = title.split(' | ')[0].trim();
  }
  
  const extractSection = (header) => {
    // Look for exact matches of "N. Header" or similar block structures
    const idx = lines.findIndex(l => l.includes(header));
    if (idx === -1) return '';
    let result = [];
    for (let i = idx + 1; i < lines.length; i++) {
      if (/^\d+\.\s/.test(lines[i]) && lines[i].length < 60) {
        break;
      }
      if (lines[i].includes('JSON-LD Schema Markup') && header !== 'JSON-LD Schema Markup') break;
      result.push(lines[i]);
    }
    return result.join('\n').trim();
  };

  seoData[f.replace('.txt', '')] = {
    docTitle: title,
    shortDesc: extractSection('Short Description'),
    longDesc: extractSection('Long Description'),
    keyBenefits: extractSection('Key Benefits'),
    faqs: extractSection('Frequently Asked Questions'),
    jsonLd: extractSection('JSON-LD'),
    metaDesc: extractSection('Meta Description'),
    seoTitle: extractSection('SEO Title Tag')
  };
});

fs.writeFileSync('src/data/seoData.json', JSON.stringify(seoData, null, 2));
console.log('Parsed ' + files.length + ' files.');
