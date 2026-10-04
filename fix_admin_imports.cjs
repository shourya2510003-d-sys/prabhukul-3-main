const fs = require('fs');
let content = fs.readFileSync('src/layouts/AdminLayout.jsx', 'utf8');

content = content.replace(/import React, { useState } from 'react';/g, "import React, { useState, useEffect } from 'react';");
if (!content.includes('useEffect')) {
  content = "import { useEffect } from 'react';\n" + content;
}
fs.writeFileSync('src/layouts/AdminLayout.jsx', content);
