const fs = require('fs');
let content = fs.readFileSync('src/components/admin/ImageUploadInput.jsx', 'utf8');

const processImageOld = `  const processImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 600; // Safe size for localStorage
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
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };`;

const processImageNew = `  const processImage = (file) => {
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
  };`;

const oldIDB = `      const request = indexedDB.open('PrabhukulDB', 1);
      request.onupgradeneeded = (ev) => {
        if (!ev.target.result.objectStoreNames.contains('images')) ev.target.result.createObjectStore('images');
        if (!ev.target.result.objectStoreNames.contains('videos')) ev.target.result.createObjectStore('videos');
      };
      request.onsuccess = (ev) => {`;

const newIDB = `      const request = indexedDB.open('PrabhukulDB', 1);
      request.onerror = (ev) => {
        console.error("IndexedDB Open Error:", ev);
        // Fallback: Just return base64 if IDB is blocked (like in Incognito)
        const mediaItem = { name: file.name, url: dataUrl, type: 'image/jpeg', size: size, alt: file.name };
        try { uploadMedia(mediaItem); } catch(e) {}
        onChange(dataUrl);
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      request.onupgradeneeded = (ev) => {
        if (!ev.target.result.objectStoreNames.contains('images')) ev.target.result.createObjectStore('images');
        if (!ev.target.result.objectStoreNames.contains('videos')) ev.target.result.createObjectStore('videos');
      };
      request.onsuccess = (ev) => {`;

content = content.replace(processImageOld, processImageNew);
content = content.replace(oldIDB, newIDB);
fs.writeFileSync('src/components/admin/ImageUploadInput.jsx', content);
