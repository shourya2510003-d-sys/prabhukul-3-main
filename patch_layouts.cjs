const fs = require('fs');

function addSyncListener(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (content.includes('pk_data_updated')) return; // Already patched
  
  // Add useEffect and useState to imports
  if (!content.includes('useState')) {
    content = content.replace("import { Outlet } from 'react-router-dom';", "import React, { useState, useEffect } from 'react';\nimport { Outlet } from 'react-router-dom';");
  }

  // Insert the hook inside the component
  const hookCode = `
  const [, setSyncTick] = useState(0);
  useEffect(() => {
    const handleSync = () => setSyncTick(t => t + 1);
    window.addEventListener('pk_data_updated', handleSync);
    return () => window.removeEventListener('pk_data_updated', handleSync);
  }, []);
  `;

  content = content.replace('export default function RootLayout() {', 'export default function RootLayout() {' + hookCode);
  content = content.replace('export default function AdminLayout() {', 'export default function AdminLayout() {' + hookCode);
  
  fs.writeFileSync(filePath, content);
}

addSyncListener('src/layouts/RootLayout.jsx');
addSyncListener('src/layouts/AdminLayout.jsx');
