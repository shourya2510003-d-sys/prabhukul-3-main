const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Dashboard.jsx', 'utf8');

if (!content.includes('Force Sync to Cloud')) {
  // Add the button above the first Grid
  const oldHeader = `        <div>
          <h1 className="text-2xl font-black text-[#2D0B0C] tracking-tight">Admin Dashboard</h1>
          <p className="text-[#5C534E] mt-1 text-sm">Welcome back, Admin! Here's what's happening today.</p>
        </div>`;
        
  const newHeader = `        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-[#2D0B0C] tracking-tight">Admin Dashboard</h1>
            <p className="text-[#5C534E] mt-1 text-sm">Welcome back, Admin! Here's what's happening today.</p>
          </div>
          <button 
            onClick={() => {
              window.dispatchEvent(new Event('pk_force_sync'));
              alert('Force Sync triggered! Check console for details.');
            }}
            className="bg-[#8D1B1C] text-white px-4 py-2 rounded-md font-bold text-sm hover:bg-[#6a1415] shadow-sm flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15-6.7L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15 6.7L3 16"></path></svg>
            Force Sync to Cloud
          </button>
        </div>`;
        
  content = content.replace(oldHeader, newHeader);
  fs.writeFileSync('src/pages/Admin/Dashboard.jsx', content);
}

// Now add the listener to db.js
let dbContent = fs.readFileSync('src/services/db.js', 'utf8');
if (!dbContent.includes('pk_force_sync')) {
  const forceSyncLogic = `
if (typeof window !== 'undefined') {
  window.addEventListener('pk_force_sync', async () => {
    console.log("Forcing manual sync to Firebase...");
    try {
      const p = localStorage.getItem('pk_products_v2');
      if (p) await pushToFirebase("prabhukul", "products", "items", JSON.parse(p));
      
      const h = localStorage.getItem('pk_homepage');
      if (h) await pushToFirebase("prabhukul", "homepage", "data", JSON.parse(h));
      
      const m = localStorage.getItem('pk_media_v2');
      if (m) await pushToFirebase("prabhukul", "media", "items", JSON.parse(m));
      
      console.log("Manual sync completed!");
      alert("Manual Sync to Firebase Completed Successfully!");
    } catch(err) {
      console.error("Force sync failed", err);
      alert("Force sync failed: " + err.message);
    }
  });
}
`;
  dbContent = dbContent + '\n' + forceSyncLogic;
  fs.writeFileSync('src/services/db.js', dbContent);
}

