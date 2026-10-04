const fs = require('fs');
let content = fs.readFileSync('src/layouts/AdminLayout.jsx', 'utf8');

if (!content.includes('useEffect')) {
  content = content.replace("import React, { useState } from 'react';", "import React, { useState, useEffect } from 'react';");
}

fs.writeFileSync('src/layouts/AdminLayout.jsx', content);
