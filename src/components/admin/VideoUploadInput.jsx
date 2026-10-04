import React, { useRef, useState } from 'react';
import { Upload, Video, Link as LinkIcon } from 'lucide-react';

export default function VideoUploadInput({ value, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);

  const saveToIDB = (base64) => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onerror = () => reject(new Error('IDB Open Error'));
      request.onupgradeneeded = (e) => {
        if (!e.target.result.objectStoreNames.contains('videos')) {
          e.target.result.createObjectStore('videos');
        }
      };
      request.onsuccess = (e) => {
        const db = e.target.result;
        const tx = db.transaction('videos', 'readwrite');
        tx.onerror = () => reject(new Error('IDB Tx Error'));
        const store = tx.objectStore('videos');
        const key = 'video_' + Date.now();
        store.put(base64, key);
        tx.oncomplete = () => resolve('idb://' + key);
      };
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    
    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Failed to read video file"));
        reader.onload = (ev) => resolve(ev.target.result);
        reader.readAsDataURL(file);
      });

      // Try IDB with a timeout
      let finalUrl = '';
      try {
        finalUrl = await Promise.race([
          saveToIDB(base64),
          new Promise((_, reject) => setTimeout(() => reject(new Error('IDB_TIMEOUT')), 5000))
        ]);
      } catch (idbErr) {
        console.warn('IDB failed or timed out for video, falling back to base64', idbErr);
        finalUrl = base64; // Warning: Large videos will exceed localStorage quota if IDB fails
      }

      onChange(finalUrl);
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (err) {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      alert('Failed to upload video: ' + err.message);
    }
  };

  return (
    <div className="w-full">
      <div className="flex gap-2 items-start mb-2">
        <div className="flex-1">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Video URL or upload PC"
            className="w-full border border-[#D4A64A]/30 px-3 py-2 text-[12px] text-[#2D0B0C] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
          />
        </div>
        
        <button
          type="button"
          onClick={() => setShowLinkInput(!showLinkInput)}
          className="shrink-0 bg-white border border-[#D4A64A]/30 text-[#2D0B0C] px-3 py-2 rounded-sm text-[11px] font-bold tracking-wider uppercase flex items-center gap-1.5 hover:bg-[#FAF6F0] transition-colors h-[34px]"
        >
          <LinkIcon size={14} />
          Link
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="shrink-0 bg-[#8D1B1C] text-white px-3 py-2 rounded-sm text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5 hover:bg-[#6c1415] transition-colors h-[34px] disabled:opacity-50"
        >
          <Upload size={14} />
          {uploading ? 'Wait...' : 'Upload PC'}
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="video/*"
        className="hidden"
      />

      {showLinkInput && (
        <div className="mb-3 p-3 bg-[#FAF6F0] border border-[#E8DDD0] rounded-sm">
          <p className="text-[10px] font-bold text-[#5C534E] mb-2 uppercase tracking-wider">Embed Video Link</p>
          <input
            type="text"
            placeholder="e.g. YouTube Embed URL or direct .mp4 link"
            onChange={(e) => onChange(e.target.value)}
            className="w-full border border-[#D4A64A]/30 px-3 py-2 text-[12px] text-[#2D0B0C] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white mb-2"
          />
          <p className="text-[10px] text-gray-500">Paste a direct link to an mp4 or a YouTube embed URL (e.g. https://www.youtube.com/embed/...).</p>
        </div>
      )}

      {value && !showLinkInput && (
        <div className="mt-2 flex items-center gap-3">
          <div className="w-24 h-16 border border-[#E8DDD0] bg-white p-1 flex items-center justify-center rounded-sm overflow-hidden">
            {value.includes('youtube.com') || value.includes('vimeo.com') ? (
              <Video className="text-[#8D1B1C] opacity-50" size={24} />
            ) : (
              <video src={value.startsWith('idb://') ? '' : value} className="max-h-full max-w-full object-contain" />
            )}
          </div>
          <p className="text-[10px] text-gray-500">Current Video Attached</p>
        </div>
      )}
    </div>
  );
}
