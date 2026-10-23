/**
 * Client-Side Media Optimizer & Fast WebP Converter
 * Compresses raw images into optimized WebP/JPEG data URLs / Blobs within ~200ms.
 */

export async function compressAndOptimizeImage(file, options = {}) {
  if (!file || !file.type.startsWith('image/')) {
    return file;
  }

  // Skip SVG
  if (file.type === 'image/svg+xml') {
    return file;
  }

  const {
    maxWidth = 1600,
    maxHeight = 1600,
    quality = 0.85,
    targetType = 'image/webp'
  } = options;

  return new Promise((resolve) => {
    // Timeout safeguard: if image processing takes > 4s, return original immediately
    const timeout = setTimeout(() => {
      console.warn('Image optimization timeout, using original file');
      resolve(file);
    }, 4000);

    const reader = new FileReader();

    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        clearTimeout(timeout);

        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return resolve(file);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'medium';
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to WebP blob
        canvas.toBlob(
          (blob) => {
            if (!blob) return resolve(file);

            const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
            const newExt = targetType === 'image/webp' ? '.webp' : '.jpg';
            const optimizedFile = new File([blob], `${baseName}${newExt}`, {
              type: targetType,
              lastModified: Date.now()
            });

            // Also attach dataURL for instantaneous preview/storage
            const dataUrl = canvas.toDataURL(targetType, quality);
            optimizedFile.dataUrl = dataUrl;

            console.log(
              `⚡ Fast-Optimized "${file.name}": ${(file.size / 1024).toFixed(1)} KB -> ${(blob.size / 1024).toFixed(1)} KB`
            );
            resolve(optimizedFile);
          },
          targetType,
          quality
        );
      };

      img.onerror = () => {
        clearTimeout(timeout);
        resolve(file);
      };
      img.src = readerEvent.target.result;
    };

    reader.onerror = () => {
      clearTimeout(timeout);
      resolve(file);
    };
    reader.readAsDataURL(file);
  });
}
