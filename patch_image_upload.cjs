const fs = require('fs');
let content = fs.readFileSync('src/components/admin/ImageUploadInput.jsx', 'utf8');

const importAdd = `import { getAdminSettings } from '../../services/db';`;

if (!content.includes('getAdminSettings')) {
  content = content.replace(
    "import { uploadFileToFirebase } from '../../services/firebase';",
    "import { uploadFileToFirebase } from '../../services/firebase';\n" + importAdd
  );
}

const uploadLogic = `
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
        // Fallback to Firebase
        downloadURL = await uploadFileToFirebase(file, 'images');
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
`;

content = content.replace(/const handleFileChange = async \((?:e|event)\) => \{[\s\S]*?catch \(err\) \{[\s\S]*?\}\n  \};/, uploadLogic.trim());

fs.writeFileSync('src/components/admin/ImageUploadInput.jsx', content);
