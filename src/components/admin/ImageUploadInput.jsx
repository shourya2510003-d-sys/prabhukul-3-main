import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { uploadMedia } from '../../services/db';

export default function ImageUploadInput({ value, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const processImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 1200; // Increased size for better refined quality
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

          const dataUrl = canvas.toDataURL('image/jpeg', 0.9); // 0.9 quality
          resolve({ dataUrl, size: Math.round(dataUrl.length / 1024) + ' KB' });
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
    try {
      const { dataUrl, size } = await processImage(file);
      const mediaItem = {
        name: file.name,
        url: dataUrl,
        type: 'image/jpeg',
        size: size,
        alt: file.name
      };
      uploadMedia(mediaItem);
      onChange(dataUrl);
    } catch (err) {
      console.error('Error processing image', err);
      alert('Failed to process image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <div className="flex gap-2 items-start">
        <div className="flex-1">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Image URL or upload from PC"
            className="w-full border border-[#D4A64A]/30 px-3 py-2 text-[12px] text-[#2D0B0C] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
          />
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="shrink-0 bg-[#8D1B1C] text-white px-3 py-2 rounded-sm text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5 hover:bg-[#6c1415] transition-colors h-[34px]"
        >
          <Upload size={14} />
          {uploading ? 'Processing...' : 'Upload from PC'}
        </button>
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      {value && (
        <div className="mt-3 flex items-center gap-3">
          <div className="w-16 h-16 border border-[#E8DDD0] bg-white p-1 overflow-hidden flex items-center justify-center rounded-sm">
            <img src={value} alt="Preview" className="max-h-full max-w-full object-contain" />
          </div>
          <p className="text-[10px] text-gray-500">Current Image Preview</p>
        </div>
      )}
    </div>
  );
}
