const fs = require('fs');
let content = fs.readFileSync('src/services/db.js', 'utf8');

content = content.replace(/let needsReset = true; \/\/ Forced reset for new images/g, "let needsReset = false;\n  if (localStorage.getItem('pk_data_version') !== 'v4') {\n    needsReset = true;\n    localStorage.setItem('pk_data_version', 'v4');\n  }");

fs.writeFileSync('src/services/db.js', content);
