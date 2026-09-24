import fs from 'fs';
import path from 'path';

const folder = '/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/Seo Product file';
const files = fs.readdirSync(folder).filter(f => f.endsWith('.txt'));

const seoData = {};

files.forEach(f => {
  const content = fs.readFileSync(path.join(folder, f), 'utf-8');
  const lines = content.split('\n').map(l => l.trim());
  
  const titleMatch = content.match(/Prabhukul.*?(?= \|)/);
  const title = titleMatch ? titleMatch[0].trim() : f.replace('.txt', '').replace(/_/g, ' ');

  let currentSection = null;
  const sections = {};
  
  // Basic state machine to collect sections by heading
  lines.forEach(line => {
    // Check if line is a numbered heading like "1. SEO Title Tag" or "11. FAQs"
    const headingMatch = line.match(/^(\d+)\.\s+(.*)/);
    if (headingMatch && headingMatch[1].length <= 2) {
       currentSection = headingMatch[2].split('(')[0].trim().toLowerCase(); // e.g., 'seo title tag', 'faqs', 'structured data'
       sections[currentSection] = [];
    } else if (currentSection) {
       sections[currentSection].push(line);
    }
  });

  // Helper to extract safely
  const getSection = (name) => {
     const keys = Object.keys(sections);
     const matchingKey = keys.find(k => k.includes(name.toLowerCase()));
     if (!matchingKey) return '';
     return sections[matchingKey].join('\n').trim();
  };

  const jsonLdSection = getSection('structured data');
  const jsonLdMatch = jsonLdSection.match(/\{[\s\S]*\}/); // naive extract of JSON object(s), we will just pass the raw block and let React inject it

  seoData[title.toLowerCase()] = {
    docTitle: title,
    shortDesc: getSection('short description'),
    longDesc: getSection('long description'),
    keyBenefits: getSection('key benefits'),
    quickFacts: getSection('quick facts'),
    faqs: getSection('faqs'),
    jsonLd: jsonLdMatch ? jsonLdMatch[0] : '', // Extract only the JSON part if possible
    metaDesc: getSection('meta description'),
    seoTitle: getSection('seo title tag')
  };
});

fs.writeFileSync('src/data/seoData.json', JSON.stringify(seoData, null, 2));
console.log('Parsed ' + Object.keys(seoData).length + ' seo files perfectly.');
