const fs = require('fs');
let content = fs.readFileSync('src/components/sections/SocialFeed.jsx', 'utf8');

content = content.replace("import { Instagram } from 'lucide-react';", "");

const svgIcon = `
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>
);
`;

content = content.replace("export default function SocialFeed() {", svgIcon + "\nexport default function SocialFeed() {");
content = content.replace("<Instagram className=\"w-5 h-5\" />", "<InstagramIcon />");

fs.writeFileSync('src/components/sections/SocialFeed.jsx', content);
