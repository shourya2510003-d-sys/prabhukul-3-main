/**
 * Client-Side Media Optimizer & Fast WebP Converter
 * Compresses raw images into optimized WebP/JPEG data URLs / Blobs within ~200ms.
 */

export async function compressAndOptimizeImage(file, options = {}) {
  if (!file) return file;

  const fileName = (file.name || '').toLowerCase();
  const isImageFile = (file.type && file.type.startsWith('image/')) ||
    /\.(jpg|jpeg|png|webp|avif|jfif|bmp|gif|svg)$/i.test(fileName);

  if (!isImageFile) {
    return file;
  }

  // Skip SVG directly
  if (file.type === 'image/svg+xml' || fileName.endsWith('.svg')) {
    return file;
  }

  const {
    maxWidth = 1600,
    maxHeight = 1600,
    quality = 0.82,
    targetType = 'image/webp'
  } = options;

  return new Promise((resolve) => {
    // Timeout safeguard: if image processing takes > 3.5s, resolve original file with FileReader fallback
    const timeout = setTimeout(() => {
      console.warn('Image optimization timeout, using direct file reader fallback');
      const fallbackReader = new FileReader();
      fallbackReader.onload = () => {
        file.dataUrl = fallbackReader.target.result;
        resolve(file);
      };
      fallbackReader.onerror = () => resolve(file);
      fallbackReader.readAsDataURL(file);
    }, 3500);

    const reader = new FileReader();

    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        clearTimeout(timeout);

        let width = img.width || 1;
        let height = img.height || 1;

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
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          file.dataUrl = readerEvent.target.result;
          return resolve(file);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'medium';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const finalizeWithDataUrl = (format, q) => {
          try {
            let dataUrl = canvas.toDataURL(format, q);
            if (!dataUrl || dataUrl === 'data:,' || !dataUrl.startsWith('data:image/')) {
              dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            }
            return dataUrl;
          } catch (e) {
            return readerEvent.target.result;
          }
        };

        const tryCreateBlob = (type, q, onDone) => {
          try {
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  onDone(blob, type);
                } else if (type !== 'image/jpeg') {
                  // Fallback to JPEG if WebP blob creation fails (Safari/macOS canvas issue)
                  tryCreateBlob('image/jpeg', 0.85, onDone);
                } else {
                  onDone(null, type);
                }
              },
              type,
              q
            );
          } catch (e) {
            if (type !== 'image/jpeg') {
              tryCreateBlob('image/jpeg', 0.85, onDone);
            } else {
              onDone(null, type);
            }
          }
        };

        tryCreateBlob(targetType, quality, (blob, resolvedType) => {
          const finalDataUrl = finalizeWithDataUrl(resolvedType || 'image/jpeg', quality);

          if (!blob) {
            file.dataUrl = finalDataUrl;
            return resolve(file);
          }

          const baseName = (file.name || 'image').substring(0, (file.name || 'image').lastIndexOf('.')) || (file.name || 'image');
          const ext = resolvedType === 'image/webp' ? '.webp' : '.jpg';
          const optimizedFile = new File([blob], `${baseName}${ext}`, {
            type: resolvedType || 'image/jpeg',
            lastModified: Date.now()
          });

          optimizedFile.dataUrl = finalDataUrl;
          console.log(
            `⚡ Optimized "${file.name}": ${(file.size / 1024).toFixed(1)} KB -> ${(blob.size / 1024).toFixed(1)} KB`
          );
          resolve(optimizedFile);
        });
      };

      img.onerror = () => {
        clearTimeout(timeout);
        file.dataUrl = readerEvent.target.result;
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
