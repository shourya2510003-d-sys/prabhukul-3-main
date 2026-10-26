import React, { useRef, useState, useEffect } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { uploadMedia, getMedia, getAdminSettings } from '../../services/db';
import { saveMediaAssetToFirestore } from '../../services/firebase';
import { compressAndOptimizeImage } from '../../utils/mediaOptimizer';

export default function ImageUploadInput({ value, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryMedia, setLibraryMedia] = useState([]);

  useEffect(() => {
    if (showLibrary) {
      setLibraryMedia(getMedia() || []);
    }
  }, [showLibrary]);

  const handleFileChange = async (e) => {
    const rawFile = e.target?.files?.[0];
    if (!rawFile) return;

    setCompressing(true);
    setUploading(true);
    
    try {
      // 1. Try resilient compression to lightweight WebP/JPEG
      let finalDataUrl = '';
      let fileForMedia = rawFile;

      try {
        const optimized = await compressAndOptimizeImage(rawFile, {
          maxWidth: 1400,
          maxHeight: 1400,
          quality: 0.85,
          targetType: 'image/webp'
        });
        if (optimized) {
          fileForMedia = optimized;
          if (optimized.dataUrl) {
            finalDataUrl = optimized.dataUrl;
          }
        }
      } catch (optErr) {
        console.warn('Optimizer exception, falling back directly to raw file reader:', optErr);
      }

      // 2. Direct fallback reader if dataUrl is not ready
      if (!finalDataUrl) {
        finalDataUrl = await new Promise((res) => {
          const fr = new FileReader();
          fr.onload = () => res(fr.target.result || '');
          fr.onerror = () => res('');
          fr.readAsDataURL(rawFile);
        });
      }

      setCompressing(false);

      if (finalDataUrl) {
        let storageRefUrl = '';

        // Priority 1: Direct Cloudinary Upload (permanent, high speed CDN, zero doc limits)
        try {
          const settings = getAdminSettings();
          const cloudName = settings?.cloudinaryCloudName || 'qdq7ult5';
          const uploadPreset = settings?.cloudinaryUploadPreset || 'prabhukul_unsigned';

          if (cloudName && uploadPreset) {
            const formData = new FormData();
            formData.append('file', finalDataUrl);
            formData.append('upload_preset', uploadPreset);

            const cldRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
              method: 'POST',
              body: formData
            });
            const cldData = await cldRes.json();
            if (cldData.secure_url) {
              storageRefUrl = cldData.secure_url;
              console.log('⚡ Uploaded directly to Cloudinary:', storageRefUrl);
            }
          }
        } catch (cldErr) {
          console.warn('Cloudinary direct upload failed, falling back to Firestore media_store:', cldErr);
        }

        // Priority 2: Fallback to Firestore media_store
        if (!storageRefUrl) {
          try {
            const fbdRef = await saveMediaAssetToFirestore(finalDataUrl, fileForMedia.name || rawFile.name);
            if (fbdRef) {
              storageRefUrl = fbdRef;
            }
          } catch (fbdErr) {
            console.warn('Firestore media_store failed, falling back to dataUrl:', fbdErr);
          }
        }

        // Final fallback: dataUrl
        if (!storageRefUrl) {
          storageRefUrl = finalDataUrl;
        }

        onChange(storageRefUrl);

        // Also save to media library for instant re-use
        const sizeStr = Math.round((fileForMedia.size || finalDataUrl.length * 0.75) / 1024) + ' KB';
        const mediaItem = { 
          name: fileForMedia.name || rawFile.name || 'uploaded-image', 
          url: storageRefUrl, 
          type: fileForMedia.type || rawFile.type || 'image/jpeg', 
          size: sizeStr, 
          alt: fileForMedia.name || rawFile.name || 'Uploaded Image' 
        };
        
        try { 
          uploadMedia(mediaItem); 
        } catch(mediaErr) { 
          console.warn('Media library warning:', mediaErr); 
        }

        if (showLibrary) setLibraryMedia(getMedia());
      } else {
        alert('Failed to read image file. Please try another image.');
      }

      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
    } catch(err) {
      setCompressing(false);
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      console.error('Upload error:', err);
      alert('Error uploading image: ' + (err.message || 'Unknown error'));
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
            placeholder="Image URL or upload PC"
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
          {compressing ? 'Optimizing...' : uploading ? 'Uploading...' : 'Upload PC'}
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,.jpg,.jpeg,.png,.webp,.svg,.avif,.jfif"
        className="hidden"
      />

      {showLibrary && (
        <div className="mb-3 p-3 bg-[#FAF6F0] border border-[#E8DDD0] rounded-sm max-h-[200px] overflow-y-auto">
          <p className="text-[10px] font-bold text-[#5C534E] mb-2 uppercase tracking-wider">Select from Library</p>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {libraryMedia.map((m, idx) => (
              <div 
                key={m.id || idx}
                onClick={() => {
                  onChange(m.url);
                  setShowLibrary(false);
                }}
                className={`cursor-pointer aspect-square border-2 rounded-sm bg-white p-1 flex items-center justify-center ${value === m.url ? 'border-[#8D1B1C]' : 'border-transparent hover:border-[#D4A64A]/50'}`}
                title={m.name}
              >
                <img loading="lazy" decoding="async" src={m.url} alt={m.name} className="max-w-full max-h-full object-contain pointer-events-none" />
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
            <img loading="lazy" decoding="async" src={value} alt="Preview" className="max-h-full max-w-full object-contain" />
          </div>
          <p className="text-[10px] text-gray-500">Current Image Preview</p>
        </div>
      )}
    </div>
  );
}
