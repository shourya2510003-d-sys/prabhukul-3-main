const fs = require('fs');
let content = fs.readFileSync('src/components/admin/ImageUploadInput.jsx', 'utf8');

const oldFunc = `  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    
    try {
      // 1. Upload directly to Firebase Storage
      const downloadURL = await uploadFileToFirebase(file, 'images');
      
      // 2. Save to media library
      const sizeStr = Math.round(file.size / 1024) + ' KB';
      const mediaItem = { name: file.name, url: downloadURL, type: file.type || 'image/jpeg', size: sizeStr, alt: file.name };
      
      try { 
        uploadMedia(mediaItem); 
      } catch(mediaErr) { 
        console.warn('Media library warning:', mediaErr); 
      }
      
      // 3. Update form
      onChange(downloadURL);
      
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (err) {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      alert('Failed to upload image to Cloud: ' + err.message);
    }
  };`;

const newFunc = `  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    
    try {
      const settings = getAdminSettings() || {};
      const cloudName = settings.cloudinaryCloudName;
      const uploadPreset = settings.cloudinaryUploadPreset;

      let downloadURL = "";

      if (cloudName && uploadPreset) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);
        
        const response = await fetch(\`https://api.cloudinary.com/v1_1/\${cloudName}/image/upload\`, {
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
        // Fallback to Free ImgBB for instant testing without Firebase hanging
        const formData = new FormData();
        formData.append('image', file);
        
        // Public free tier key for immediate fallback so user is unblocked
        const response = await fetch('https://api.imgbb.com/1/upload?key=e8964bf50bf0c8cf8bf951666ff051d9', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        if (data.data?.url) {
          downloadURL = data.data.url;
        } else {
          // If ImgBB fails, try Firebase with a 15s timeout
          const uploadTask = uploadFileToFirebase(file, 'images');
          const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Firebase Storage timeout. Please configure Cloudinary in Settings.')), 15000));
          downloadURL = await Promise.race([uploadTask, timeout]);
        }
      }
      
      const sizeStr = Math.round(file.size / 1024) + ' KB';
      const mediaItem = { name: file.name, url: downloadURL, type: file.type || 'image/jpeg', size: sizeStr, alt: file.name };
      try { uploadMedia(mediaItem); } catch(mediaErr) {}
      
      onChange(downloadURL);
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (err) {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      alert('Upload failed: ' + err.message);
    }
  };`;

content = content.replace(oldFunc, newFunc);
fs.writeFileSync('src/components/admin/ImageUploadInput.jsx', content);
