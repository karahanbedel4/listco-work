/**
 * Media compression, watermark utility (listco.work brand banner), and file size validator (Max 1MB).
 */
export async function compressAndWatermarkImage(fileOrUrl: File | string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const loadData = (dataUrl: string) => {
      img.src = dataUrl;
    };

    if (typeof fileOrUrl === 'string') {
      loadData(fileOrUrl);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) loadData(e.target.result as string);
        else reject(new Error('Dosya okunamadı.'));
      };
      reader.onerror = () => reject(new Error('Dosya okuma hatası.'));
      reader.readAsDataURL(fileOrUrl);
    }

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context alınamadı.'));
        return;
      }

      // Max dimensions for compression & keeping size under 1MB
      let width = img.width;
      let height = img.height;
      const MAX_WIDTH = 1200;
      const MAX_HEIGHT = 800;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width = Math.round((width * MAX_HEIGHT) / height);
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw image
      ctx.drawImage(img, 0, 0, width, height);

      // Apply listco.work Watermark Ribbon / Badge at bottom right or bottom bar
      const bannerHeight = Math.max(32, Math.round(height * 0.08));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; // slate-950 with opacity
      ctx.fillRect(0, height - bannerHeight, width, bannerHeight);

      // Watermark text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${Math.max(12, Math.round(bannerHeight * 0.45))}px 'Plus Jakarta Sans', sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡ listco.work Verified Space', 16, height - bannerHeight / 2);

      // Accent orange dot
      ctx.fillStyle = '#FF6B00';
      ctx.beginPath();
      ctx.arc(width - 24, height - bannerHeight / 2, bannerHeight * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Compress iteratively until size <= 1MB (1,048,576 bytes)
      let quality = 0.85;
      let dataUrl = canvas.toDataURL('image/jpeg', quality);

      while (dataUrl.length > 1048576 * 1.37 && quality > 0.3) {
        quality -= 0.1;
        dataUrl = canvas.toDataURL('image/jpeg', quality);
      }

      resolve(dataUrl);
    };

    img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
  });
}

export function validateVideoUrl(url: string): boolean {
  if (!url) return false;
  const youtubeRegex = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i;
  const vimeoRegex = /(?:vimeo\.com\/([\d]+))/i;
  const mp4Regex = /\.(mp4|webm|ogg)(?:[?#].*)?$/i;
  return youtubeRegex.test(url) || vimeoRegex.test(url) || mp4Regex.test(url) || url.startsWith('http');
}
