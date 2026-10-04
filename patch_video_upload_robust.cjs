const fs = require('fs');
let content = fs.readFileSync('src/components/admin/VideoUploadInput.jsx', 'utf8');

const oldHandleFileChange = `  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    
    // Save to IndexedDB
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target.result;
      
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onupgradeneeded = (e) => {
        if (!e.target.result.objectStoreNames.contains('videos')) {
          e.target.result.createObjectStore('videos');
        }
      };
      request.onsuccess = (e) => {
        const db = e.target.result;
        const tx = db.transaction('videos', 'readwrite');
        const store = tx.objectStore('videos');
        const key = 'video_' + Date.now();
        store.put(base64, key);
        
        tx.oncomplete = () => {
          onChange('idb://' + key);
          setUploading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        };
      };
      request.onerror = () => {
        alert('Failed to save video. It might be too large.');
        setUploading(false);
      };
    };
    reader.readAsDataURL(file);
  };`;

const newHandleFileChange = `  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    
    // Save to IndexedDB
    const reader = new FileReader();
    reader.onerror = () => {
      alert("Failed to read video file");
      setUploading(false);
    };
    reader.onload = (ev) => {
      const base64 = ev.target.result;
      
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onerror = () => {
        alert('Failed to open IndexedDB. Try disabling Incognito mode.');
        setUploading(false);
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
          setUploading(false);
        };
        
        const store = tx.objectStore('videos');
        const key = 'video_' + Date.now();
        store.put(base64, key);
        
        tx.oncomplete = () => {
          onChange('idb://' + key);
          setUploading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        };
      };
    };
    reader.readAsDataURL(file);
  };`;

content = content.replace(oldHandleFileChange, newHandleFileChange);
fs.writeFileSync('src/components/admin/VideoUploadInput.jsx', content);
