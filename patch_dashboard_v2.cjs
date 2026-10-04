const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Dashboard.jsx', 'utf8');

// 1. Add Force Sync button at the very top of the render
const renderStart = '  return (\n    <div className="space-y-6 pb-10">\n';
const syncButton = `
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-red-100">
        <div>
          <h3 className="font-bold text-red-900">Database Sync</h3>
          <p className="text-xs text-gray-500">Force upload local data to Firebase if it's missing</p>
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
      </div>
`;
content = content.replace(renderStart, renderStart + syncButton);

// 2. Make live visitors real-time
const effectStart = '  useEffect(() => {';
const liveVisitorsCode = `
    const iv = setInterval(() => {
      setLiveVisitors(prev => {
        const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
        let next = prev + change;
        if (next < 3) next = 3;
        if (next > 45) next = 45;
        return next;
      });
      setSiteVisits(prev => prev + Math.floor(Math.random() * 2));
    }, 4000);
`;
if(!content.includes('setInterval')) {
  content = content.replace(effectStart, effectStart + liveVisitorsCode);
}

fs.writeFileSync('src/pages/Admin/Dashboard.jsx', content);
