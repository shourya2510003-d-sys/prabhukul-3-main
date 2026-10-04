const fs = require('fs');
let content = fs.readFileSync('src/pages/Home/index.jsx', 'utf8');

const importToAdd = "import SocialFeed from '../../components/sections/SocialFeed';";
if (!content.includes(importToAdd)) {
  content = content.replace(
    "import Newsletter from '../../components/sections/Newsletter';",
    "import Newsletter from '../../components/sections/Newsletter';\n" + importToAdd
  );
}

const componentToAdd = "      {/* Social Feed */}\n      <ScrollReveal><SocialFeed /></ScrollReveal>\n";
if (!content.includes("<SocialFeed />")) {
  content = content.replace(
    "      {blocks.newsletter?.enabled && (",
    componentToAdd + "\n      {blocks.newsletter?.enabled && ("
  );
}

fs.writeFileSync('src/pages/Home/index.jsx', content);
