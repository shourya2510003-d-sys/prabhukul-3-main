import React, { useRef, useState, useEffect } from 'react';
import { Upload, Video as VideoIcon, Link as LinkIcon } from 'lucide-react';

export default function VideoUploadInput({ value, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [mode, setMode] = useState('link'); // 'link' or 'upload'

  // If value starts with idb://, it's an uploaded video
  useEffect(() => {
    if (value && value.startsWith('idb://')) {
      setMode('upload');
    } else if (value) {
      setMode('link');
    }
  }, [value]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const timeout = setTimeout(() => {
      clearTimeout(timeout); setUploading(false);
      alert('Upload timed out! The browser database is busy or blocked (e.g. Incognito mode). Please refresh or close other tabs.');
    }, 15000);
    
    // Save to IndexedDB
    const reader = new FileReader();
    reader.onerror = () => {
      alert("Failed to read video file");
      clearTimeout(timeout); setUploading(false);
    };
    reader.onload = (ev) => {
      const base64 = ev.target.result;
      
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onerror = () => {
        alert('Failed to open IndexedDB. Try disabling Incognito mode.');
        clearTimeout(timeout); setUploading(false);
      };
      request.onupgradeneeded = (e) => {
        if (!e.target.result.objectStoreNames.contains('videos')) {
          e.target.result.createObjectStore('videos');
        }
      };
      request.onsuccess = (e) => {
        const db = e.target.result;
        const tx = db.transaction('videos', 'readwrite');
        
        tx.onerror = (err) => {
          alert('Failed to save video. It might be too large.');
          clearTimeout(timeout); setUploading(false);
        };
        
        const store = tx.objectStore('videos');
        const key = 'video_' + Date.now();
        store.put(base64, key);
        
        tx.oncomplete = () => {
          onChange('idb://' + key);
          clearTimeout(timeout); setUploading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        };
      };
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full">
      <div className="flex gap-2 items-start mb-2">
        <div className="flex-1">
          {mode === 'link' ? (
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Paste YouTube or .mp4 link here"
              className="w-full border border-[#D4A64A]/30 px-3 py-2 text-[12px] text-[#2D0B0C] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
            />
          ) : (
            <div className="w-full border border-[#D4A64A]/30 px-3 py-2 text-[12px] text-green-700 bg-green-50 rounded-sm flex items-center gap-2 font-medium">
              <VideoIcon size={14} />
              {value?.startsWith('idb://') ? 'Device Video Uploaded Successfully' : 'Waiting for upload...'}
            </div>
          )}
        </div>
        
        <button
          type="button"
          onClick={() => {
            setMode('link');
            if (value?.startsWith('idb://')) onChange(''); // clear if switching modes
          }}
          className={`shrink-0 border px-3 py-2 rounded-sm text-[11px] font-bold tracking-wider uppercase flex items-center gap-1.5 h-[34px] transition-colors ${mode === 'link' ? 'bg-[#FAF6F0] border-[#D4A64A]/50 text-[#2D0B0C]' : 'bg-white border-[#D4A64A]/30 text-gray-400 hover:bg-gray-50'}`}
        >
          <LinkIcon size={14} />
          Link
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('upload');
            fileInputRef.current?.click();
          }}
          disabled={uploading}
          className={`shrink-0 px-3 py-2 rounded-sm text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5 h-[34px] transition-colors ${mode === 'upload' ? 'bg-[#8D1B1C] text-white' : 'bg-white border border-[#D4A64A]/30 text-[#2D0B0C] hover:bg-[#FAF6F0]'}`}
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
    </div>
  );
}
