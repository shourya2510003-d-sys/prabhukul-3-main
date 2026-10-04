const fs = require('fs');

function patchFile(file) {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(
    /setUploading\(true\);/g,
    `setUploading(true);
    const timeout = setTimeout(() => {
      setUploading(false);
      alert('Upload timed out! The browser database is busy or blocked (e.g. Incognito mode). Please refresh or close other tabs.');
    }, 15000);`
  );

  content = content.replace(
    /setUploading\(false\);/g,
    `clearTimeout(timeout); setUploading(false);`
  );
  
  fs.writeFileSync(file, content);
}

patchFile('src/components/admin/ImageUploadInput.jsx');
patchFile('src/components/admin/VideoUploadInput.jsx');
