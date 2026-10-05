const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Homepage.jsx', 'utf8');

// 1. Add socialFeed to sectionsList
const addSection = `{ key: 'socialFeed', name: 'As Seen on Social (Reels)', fields: [{ name: 'video1', label: 'Video 1 (MP4)', type: 'video' }, { name: 'link1', label: 'Link 1 (Instagram)', type: 'text' }, { name: 'video2', label: 'Video 2 (MP4)', type: 'video' }, { name: 'link2', label: 'Link 2 (Instagram)', type: 'text' }, { name: 'video3', label: 'Video 3 (MP4)', type: 'video' }, { name: 'link3', label: 'Link 3 (Instagram)', type: 'text' }, { name: 'video4', label: 'Video 4 (MP4)', type: 'video' }, { name: 'link4', label: 'Link 4 (Instagram)', type: 'text' }] },
    { key: 'footer', name: 'Footer Settings', fields: [] }`;
content = content.replace("{ key: 'footer', name: 'Footer Settings', fields: [] }", addSection);

// 2. We need to add reorder logic.
const reorderFunc = `
  const handleMoveUp = (index) => {
    if (index === 0) return;
    const updated = { ...data };
    const order = [...updated.blocks.layoutOrder];
    [order[index - 1], order[index]] = [order[index], order[index - 1]];
    updated.blocks.layoutOrder = order;
    setData(updated);
  };

  const handleMoveDown = (index) => {
    if (index === data.blocks.layoutOrder.length - 1) return;
    const updated = { ...data };
    const order = [...updated.blocks.layoutOrder];
    [order[index + 1], order[index]] = [order[index], order[index + 1]];
    updated.blocks.layoutOrder = order;
    setData(updated);
  };
`;

content = content.replace("const handleSave = () => {", reorderFunc + "\n  const handleSave = () => {");

// 3. Render based on layoutOrder
const oldRenderList = `          {sectionsList.map((section) => {
            const blockData = data.blocks[section.key];
            const isEnabled = blockData?.enabled;
            const isExpanded = expandedSection === section.key;`;

const newRenderList = `          {(data.blocks.layoutOrder || sectionsList.map(s => s.key))
            .filter(key => sectionsList.find(s => s.key === key)) // Ensure valid key
            .map((key, index) => {
            const section = sectionsList.find(s => s.key === key);
            const blockData = data.blocks[section.key];
            const isEnabled = blockData?.enabled;
            const isExpanded = expandedSection === section.key;`;
            
content = content.replace(oldRenderList, newRenderList);

// Add lucide icons ArrowUp, ArrowDown
content = content.replace(
  "import { Save, Check, RefreshCw, Eye, EyeOff, AlertCircle } from 'lucide-react';",
  "import { Save, Check, RefreshCw, Eye, EyeOff, AlertCircle, ArrowUp, ArrowDown } from 'lucide-react';"
);

// Add Up/Down buttons in UI
const oldItemTop = `<div className="flex items-center justify-between p-4 bg-white border border-[#E8DDD0] rounded-sm group">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleToggleBlock(section.key)}`;
                      
const newItemTop = `<div className="flex items-center justify-between p-4 bg-white border border-[#E8DDD0] rounded-sm group">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col gap-1 mr-2">
                      <button onClick={() => handleMoveUp(index)} disabled={index === 0} className="text-gray-400 hover:text-gray-800 disabled:opacity-30"><ArrowUp size={16} /></button>
                      <button onClick={() => handleMoveDown(index)} disabled={index === (data.blocks.layoutOrder?.length || sectionsList.length) - 1} className="text-gray-400 hover:text-gray-800 disabled:opacity-30"><ArrowDown size={16} /></button>
                    </div>
                    <button
                      onClick={() => handleToggleBlock(section.key)}`;
                      
content = content.replace(oldItemTop, newItemTop);

fs.writeFileSync('src/pages/Admin/Homepage.jsx', content);
