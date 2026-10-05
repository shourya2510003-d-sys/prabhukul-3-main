import React, { useRef, useState } from 'react';
import { Upload, Video, Link as LinkIcon } from 'lucide-react';
import { uploadFileToFirebase } from '../../services/firebase';
import { getAdminSettings } from '../../services/db';

export default function VideoUploadInput({ value, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    
    try {
      const settings = getAdminSettings();
      const cloudName = settings?.cloudinaryCloudName;
      const uploadPreset = settings?.cloudinaryUploadPreset;

      let downloadURL = "";

      if (cloudName && uploadPreset) {
        // Upload to Cloudinary
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);
        
        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
          method: 'POST',
          body: formData,
        });
        
        const data = await response.json();
        
        if (data.secure_url) {
          downloadURL = data.secure_url;
        } else {
          throw new Error(data.error?.message || 'Cloudinary upload failed');
        }
      } else {
        // Fallback to Firebase
        downloadURL = await uploadFileToFirebase(file, 'videos');
      }

      onChange(downloadURL);
      
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (err) {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      alert('Upload failed. Check Cloudinary settings in Admin > Settings. Error: ' + err.message);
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
          <p className="text-[10px] text-gray-500">Paste a direct link to an mp4 or a YouTube embed URL.</p>
        </div>
      )}

      {value && !showLinkInput && (
        <div className="mt-2 flex items-center gap-3">
          <div className="w-24 h-16 border border-[#E8DDD0] bg-white p-1 flex items-center justify-center rounded-sm overflow-hidden">
            {value.includes('youtube.com') || value.includes('vimeo.com') ? (
              <Video className="text-[#8D1B1C] opacity-50" size={24} />
            ) : (
              <video src={value} className="max-h-full max-w-full object-contain" />
            )}
          </div>
          <p className="text-[10px] text-gray-500">Current Video Attached</p>
        </div>
      )}
    </div>
  );
}
