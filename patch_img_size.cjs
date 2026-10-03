const fs = require('fs');
let content = fs.readFileSync('src/components/admin/ImageUploadInput.jsx', 'utf8');

// Change 1200 to 600
content = content.replace('const MAX_SIZE = 1200;', 'const MAX_SIZE = 600;');
// Change 0.9 to 0.7
content = content.replace("canvas.toDataURL('image/jpeg', 0.9);", "canvas.toDataURL('image/jpeg', 0.7);");

// Alert specific errors
const oldCatch = `    } catch (err) {
      console.error('Error processing image', err);
      alert('Failed to process image');
    }`;

const newCatch = `    } catch (err) {
      console.error('Error processing image', err);
      if (err.name === 'QuotaExceededError' || err.message.includes('quota')) {
        alert('Storage limit reached. Please clear old images from Media Library or use smaller images.');
      } else {
        alert('Failed to process image: ' + err.message);
      }
    }`;
content = content.replace(oldCatch, newCatch);

fs.writeFileSync('src/components/admin/ImageUploadInput.jsx', content);
