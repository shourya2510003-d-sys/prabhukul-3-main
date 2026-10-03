const fs = require('fs');
let content = fs.readFileSync('src/components/admin/ImageUploadInput.jsx', 'utf8');

const oldHandleFileChange = `  const handleFileChange = async (e) => {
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
      
      // Update library if open
      if (showLibrary) setLibraryMedia(getMedia());
    } catch (err) {
      console.error('Error processing image', err);
      if (err && (err.name === 'QuotaExceededError' || (err.message && err.message.includes('quota')))) {
        alert('Storage limit reached! Please clear old images from Media Library or use a smaller image.');
      } else {
        alert('Failed to process image. It might be too large or corrupted.');
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };`;

const newHandleFileChange = `  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const { dataUrl, size } = await processImage(file);
      
      // Save directly to IDB to bypass Quota issues permanently
      const request = indexedDB.open('PrabhukulDB', 1);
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
          const finalUrl = 'idb://' + key;
          
          // Only pass tiny reference to Media Library & Form
          const mediaItem = {
            name: file.name,
            url: finalUrl,
            type: 'image/jpeg',
            size: size,
            alt: file.name
          };
          uploadMedia(mediaItem);
          onChange(finalUrl);
          
          if (showLibrary) setLibraryMedia(getMedia());
          setUploading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        };
      };
    } catch (err) {
      console.error('Error processing image', err);
      alert('Failed to process image. It might be too large or corrupted.');
      setUploading(false);
    }
  };`;

content = content.replace(oldHandleFileChange, newHandleFileChange);
fs.writeFileSync('src/components/admin/ImageUploadInput.jsx', content);
