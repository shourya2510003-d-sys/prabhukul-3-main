const fs = require('fs');
let content = fs.readFileSync('src/components/admin/ImageUploadInput.jsx', 'utf8');

// Replace the entire handleFileChange and processImage with a robust timeout-based fallback wrapper
const newMethods = `
  const processImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image format. Note: HEIC is not supported, please use JPG/PNG."));
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const MAX_SIZE = 500; // Even smaller for safer localStorage fallback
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
      request.onerror = (ev) => reject(new Error("IDB Open Error"));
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
        // finalUrl remains dataUrl (Base64)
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
`;

const processImageRegex = /const processImage = \(file\) => \{[\s\S]*?const handleFileChange = async \(e\) => \{[\s\S]*?alert\('Upload timed out!.*?\}[\s\S]*?clearTimeout\(timeout\); setUploading\(false\);[\s\S]*?\};/m;

content = content.replace(processImageRegex, newMethods.trim());
fs.writeFileSync('src/components/admin/ImageUploadInput.jsx', content);
