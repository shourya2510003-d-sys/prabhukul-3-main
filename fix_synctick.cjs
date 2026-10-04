const fs = require('fs');

function fixSyncTick(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace('const [, setSyncTick] = useState(0);', 'const [syncTick, setSyncTick] = useState(0);');
  fs.writeFileSync(filePath, content);
}

fixSyncTick('src/layouts/RootLayout.jsx');
fixSyncTick('src/layouts/AdminLayout.jsx');
