const fs = require('fs');

function addKeyToOutlet(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/<Outlet \/>/g, '<Outlet key={syncTick} />');
  fs.writeFileSync(filePath, content);
}

addKeyToOutlet('src/layouts/RootLayout.jsx');
addKeyToOutlet('src/layouts/AdminLayout.jsx');
