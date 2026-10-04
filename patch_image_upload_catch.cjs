const fs = require('fs');
let content = fs.readFileSync('src/components/admin/ImageUploadInput.jsx', 'utf8');

const oldComplete = `        tx.oncomplete = () => {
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
        };`;

const newComplete = `        tx.oncomplete = () => {
          try {
            const finalUrl = 'idb://' + key;
            
            // Only pass tiny reference to Media Library & Form
            const mediaItem = {
              name: file.name,
              url: finalUrl,
              type: 'image/jpeg',
              size: size,
              alt: file.name
            };
            
            // This might throw QuotaExceededError if localStorage is inexplicably full
            try {
              uploadMedia(mediaItem);
            } catch (mediaErr) {
              console.warn('Failed to add to media library due to quota, but image is still saved to IDB', mediaErr);
              // We can still proceed because IDB saved the image!
            }
            
            onChange(finalUrl);
            
            if (showLibrary) setLibraryMedia(getMedia());
          } catch (innerErr) {
            console.error('Error in oncomplete:', innerErr);
            alert('An error occurred while finalizing the upload.');
          } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
          }
        };
        
        tx.onerror = (err) => {
          console.error('IDB Transaction Error:', err);
          alert('Failed to save image to IndexedDB. Device storage might be full.');
          setUploading(false);
        };`;

content = content.replace(oldComplete, newComplete);
fs.writeFileSync('src/components/admin/ImageUploadInput.jsx', content);
