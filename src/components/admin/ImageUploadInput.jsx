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
        img.onerror = () => reject(new Error("Invalid image format"));
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const MAX_SIZE = 600;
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

            const dataUrl = canvas.toDataURL('image/jpeg', 0.7); 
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

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const timeout = setTimeout(() => {
      clearTimeout(timeout); setUploading(false);
      alert('Upload timed out! The browser database is busy or blocked (e.g. Incognito mode). Please refresh or close other tabs.');
    }, 15000);
    try {
      const { dataUrl, size } = await processImage(file);
      
      // Save directly to IDB to bypass Quota issues permanently
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onerror = (ev) => {
        console.error("IndexedDB Open Error:", ev);
        // Fallback: Just return base64 if IDB is blocked (like in Incognito)
        const mediaItem = { name: file.name, url: dataUrl, type: 'image/jpeg', size: size, alt: file.name };
        try { uploadMedia(mediaItem); } catch(e) {}
        onChange(dataUrl);
        clearTimeout(timeout); setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      request.onupgradeneeded = (ev) => {
        if (!ev.target.result.objectStoreNames.contains('images')) ev.target.result.createObjectStore('images');
        if (!ev.target.result.objectStoreNames.contains('videos')) ev.target.result.createObjectStore('videos');
      };
      request.onsuccess = (ev) => {
        const db = ev.target.result;
        const tx = db.transaction('images', 'readwrite');
        const key = 'img_' + Math.random().toString(36).substring(2,10) + Date.now();
        tx.objectStore('images').put(dataUrl, key);
        tx.oncomplete = () => {
          try {
            const finalUrl = 'idb://' + key;
            
            // Only pass tiny reference to Media Library & Form
            const mediaItem = {
              name: file.name,
              url: finalUrl,
              type: 'image/jpeg',
              size: size,
              alt: file.name
            };
            
            // This might throw QuotaExceededError if localStorage is inexplicably full
            try {
              uploadMedia(mediaItem);
            } catch (mediaErr) {
              console.warn('Failed to add to media library due to quota, but image is still saved to IDB', mediaErr);
              // We can still proceed because IDB saved the image!
            }
            
            onChange(finalUrl);
            
            if (showLibrary) setLibraryMedia(getMedia());
          } catch (innerErr) {
            console.error('Error in oncomplete:', innerErr);
            alert('An error occurred while finalizing the upload.');
          } finally {
            clearTimeout(timeout); setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
          }
        };
        
        tx.onerror = (err) => {
          console.error('IDB Transaction Error:', err);
          alert('Failed to save image to IndexedDB. Device storage might be full.');
          clearTimeout(timeout); setUploading(false);
        };
      };
    } catch (err) {
      console.error('Error processing image', err);
      alert('Failed to process image. It might be too large or corrupted.');
      clearTimeout(timeout); setUploading(false);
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
