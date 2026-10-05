const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Homepage.jsx', 'utf8');

// 1. Fix the map function to use layoutOrder
const oldRenderList = `        {sectionsList.map((sec) => {
          const blockState = data.blocks[sec.key] || { enabled: true };
          const isExpanded = expandedSection === sec.key;`;

const newRenderList = `        {(data.blocks.layoutOrder || sectionsList.map(s => s.key))
          .filter(key => sectionsList.find(s => s.key === key)) // Ensure valid key
          .map((key, index) => {
          const sec = sectionsList.find(s => s.key === key);
          const blockState = data.blocks[sec.key] || { enabled: true };
          const isExpanded = expandedSection === sec.key;`;
          
if (content.includes(oldRenderList)) {
  content = content.replace(oldRenderList, newRenderList);
}

// 2. Add Up/Down buttons in UI
const oldItemTop = `              {/* Head row */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleToggleBlock(sec.key)}`;

const newItemTop = `              {/* Head row */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1 mr-2 bg-gray-100 p-1 rounded-sm border border-gray-200">
                    <button onClick={() => handleMoveUp(index)} disabled={index === 0} className="text-gray-400 hover:text-gray-800 disabled:opacity-30 p-0.5"><ArrowUp size={14} /></button>
                    <button onClick={() => handleMoveDown(index)} disabled={index === (data.blocks.layoutOrder?.length || sectionsList.length) - 1} className="text-gray-400 hover:text-gray-800 disabled:opacity-30 p-0.5"><ArrowDown size={14} /></button>
                  </div>
                  <button
                    onClick={() => handleToggleBlock(sec.key)}`;

if (content.includes(oldItemTop)) {
  content = content.replace(oldItemTop, newItemTop);
}

fs.writeFileSync('src/pages/Admin/Homepage.jsx', content);
