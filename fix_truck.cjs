const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Settings.jsx', 'utf8');
content = content.replace(/import { (.*) } from 'lucide-react';/, "import { $1, Truck } from 'lucide-react';");
fs.writeFileSync('src/pages/Admin/Settings.jsx', content);
