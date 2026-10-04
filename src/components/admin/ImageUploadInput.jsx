import React, { useRef, useState, useEffect } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { uploadMedia, getMedia } from '../../services/db';

export default function ImageUploadInput({ value, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryMedia, setLibraryMedia] = useState([]);

  useEffect(() => {
    if (showLibrary) {
      setLibraryMedia(getMedia() || []);
    }
  }, [showLibrary]);

  const processImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image format. Note: HEIC (iPhone) is not supported, use JPG/PNG."));
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const MAX_SIZE = 500; // Smaller size for safer localStorage fallback
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_SIZE) {
                height *= MAX_SIZE / width;
                width = MAX_SIZE;
              }
            } else {
              if (height > MAX_SIZE) {
                width *= MAX_SIZE / height;
                height = MAX_SIZE;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            const dataUrl = canvas.toDataURL('image/jpeg', 0.6); 
            resolve({ dataUrl, size: Math.round(dataUrl.length / 1024) + ' KB' });
          } catch(err) {
            reject(err);
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const saveToIDB = (dataUrl) => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onerror = () => reject(new Error("IDB Open Error"));
      request.onupgradeneeded = (ev) => {
        if (!ev.target.result.objectStoreNames.contains('images')) ev.target.result.createObjectStore('images');
        if (!ev.target.result.objectStoreNames.contains('videos')) ev.target.result.createObjectStore('videos');
      };
      request.onsuccess = (ev) => {
        const db = ev.target.result;
        const tx = db.transaction('images', 'readwrite');
        tx.onerror = () => reject(new Error("IDB Tx Error"));
        const key = 'img_' + Math.random().toString(36).substring(2,10) + Date.now();
        tx.objectStore('images').put(dataUrl, key);
        tx.oncomplete = () => resolve('idb://' + key);
      };
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    let finalUrl = '';
    let finalSize = '';
    
    try {
      // 1. Process Image (with 8s timeout)
      const { dataUrl, size } = await Promise.race([
        processImage(file),
        new Promise((_, reject) => setTimeout(() => reject(new Error('IMAGE_PROCESS_TIMEOUT')), 8000))
      ]);
      
      finalUrl = dataUrl;
      finalSize = size;
      
      // 2. Try IDB (with 2s timeout fallback)
      try {
        finalUrl = await Promise.race([
          saveToIDB(dataUrl),
          new Promise((_, reject) => setTimeout(() => reject(new Error('IDB_TIMEOUT')), 2000))
        ]);
      } catch(idbErr) {
        console.warn('IDB failed or timed out, falling back to base64', idbErr);
      }
      
      // 3. Save to media library and update form
      const mediaItem = { name: file.name, url: finalUrl, type: 'image/jpeg', size: finalSize, alt: file.name };
      try { 
        uploadMedia(mediaItem); 
      } catch(mediaErr) { 
        console.warn('Media library full', mediaErr); 
      }
      
      onChange(finalUrl);
      if (showLibrary) setLibraryMedia(getMedia());
      
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
    } catch(err) {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (err.message === 'IMAGE_PROCESS_TIMEOUT') {
        alert("Image processing timed out! If you are uploading an iPhone HEIC image, please convert it to JPG/PNG first.");
      } else {
        alert("Upload Failed: " + err.message);
      }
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
            placeholder="Image URL or upload/select"
            className="w-full border border-[#D4A64A]/30 px-3 py-2 text-[12px] text-[#2D0B0C] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
          />
        </div>
        
        <button
          type="button"
          onClick={() => setShowLibrary(!showLibrary)}
          className="shrink-0 bg-white border border-[#D4A64A]/30 text-[#2D0B0C] px-3 py-2 rounded-sm text-[11px] font-bold tracking-wider uppercase flex items-center gap-1.5 hover:bg-[#FAF6F0] transition-colors h-[34px]"
        >
          <ImageIcon size={14} />
          Library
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
        accept="image/*"
        className="hidden"
      />

      {showLibrary && (
        <div className="mb-3 p-3 bg-[#FAF6F0] border border-[#E8DDD0] rounded-sm max-h-[200px] overflow-y-auto">
          <p className="text-[10px] font-bold text-[#5C534E] mb-2 uppercase tracking-wider">Select from Library</p>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {libraryMedia.map(m => (
              <div 
                key={m.id}
                onClick={() => {
                  onChange(m.url);
                  setShowLibrary(false);
                }}
                className={`cursor-pointer aspect-square border-2 rounded-sm bg-white p-1 flex items-center justify-center ${value === m.url ? 'border-[#8D1B1C]' : 'border-transparent hover:border-[#D4A64A]/50'}`}
                title={m.name}
              >
                <img src={m.url} alt={m.name} className="max-w-full max-h-full object-contain pointer-events-none" />
              </div>
            ))}
            {libraryMedia.length === 0 && (
              <p className="text-xs text-gray-400 col-span-full">No media found.</p>
            )}
          </div>
        </div>
      )}

      {value && !showLibrary && (
        <div className="mt-2 flex items-center gap-3">
          <div className="w-16 h-16 border border-[#E8DDD0] bg-white p-1 flex items-center justify-center rounded-sm overflow-hidden">
            <img src={value} alt="Preview" className="max-h-full max-w-full object-contain" />
          </div>
          <p className="text-[10px] text-gray-500">Current Image Preview</p>
        </div>
      )}
    </div>
  );
}
