const fs = require('fs');
let content = fs.readFileSync('src/routes/index.jsx', 'utf8');

if (!content.includes("import ConnectPage from '../pages/Connect';")) {
  content = content.replace(
    "import AdminSettings from '../pages/Admin/Settings';",
    "import AdminSettings from '../pages/Admin/Settings';\nimport ConnectPage from '../pages/Connect';"
  );
  
  content = content.replace(
    "<Route path=\"contact\" element={<Contact />} />",
    "<Route path=\"contact\" element={<Contact />} />\n        <Route path=\"connect\" element={<ConnectPage />} />"
  );
  
  fs.writeFileSync('src/routes/index.jsx', content);
}
