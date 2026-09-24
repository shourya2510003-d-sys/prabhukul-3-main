import fs from 'fs';
import path from 'path';

const folder = '/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/Seo Product file';
const files = fs.readdirSync(folder).filter(f => f.endsWith('.txt'));

const seoData = {};

files.forEach(f => {
  const content = fs.readFileSync(path.join(folder, f), 'utf-8');
  
  const extractSection = (header) => {
    const regex = new RegExp(`^\\d*\\.?\\s*${header}.*?\\n([\\s\\S]*?)(?:^\\d+\\.|\n\n\\d+\\.|$)`, 'm');
    const match = content.match(regex);
    let txt = match ? match[1].trim() : '';
    // Strip trailing lines that might look like JioMart headers if they got caught
    if (txt.includes('JioMart Listing Title')) {
        txt = txt.split('JioMart Listing Title')[0].trim();
    }
    return txt;
  };

  const titleMatch = content.match(/Prabhukul.*?(?= \|)/);
  const title = titleMatch ? titleMatch[0].trim() : f.replace('.txt', '').replace(/_/g, ' ');

  seoData[title.toLowerCase()] = {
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
console.log('Parsed ' + Object.keys(seoData).length + ' seo files cleanly.');
