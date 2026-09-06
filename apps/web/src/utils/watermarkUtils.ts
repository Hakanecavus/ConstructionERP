/**
 * Minimalist 50% Transparent Watermark Overlay for ConstructionERP Field Photos.
 * Does NOT block or cover the photo background. Photo is 100% visible underneath.
 */
export const addWatermarkToImage = (
  imageSrc: string,
  _projectName?: string,
  _taskTitle?: string
): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(imageSrc);
        return;
      }

      canvas.width = img.width;
      canvas.height = img.height;

      // Draw base image without any background dark banners (Photo 100% visible)
      ctx.drawImage(img, 0, 0);

      // Watermark Text: Small, subtle "ConstructionERP" tag with 50% opacity
      const now = new Date();
      const dateStr = now.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const text = `ConstructionERP • ${dateStr}`;

      // Calculate small, elegant font size (2.5% of canvas width)
      const fontSize = Math.max(11, Math.round(img.width * 0.025));
      ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = 'bottom';

      // Set 50% opacity so the photo underneath is fully visible
      ctx.globalAlpha = 0.5;

      const paddingRight = Math.max(16, Math.round(img.width * 0.03));
      const paddingBottom = Math.max(12, Math.round(img.height * 0.03));
      const textWidth = ctx.measureText(text).width;
      const x = canvas.width - paddingRight - textWidth;
      const y = canvas.height - paddingBottom;

      // Subtle dark drop shadow for contrast on white/bright photos
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillText(text, x + 1, y + 1);

      // 50% White Watermark Text
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fillText(text, x, y);

      // Reset alpha
      ctx.globalAlpha = 1.0;

      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };

    img.onerror = () => {
      resolve(imageSrc);
    };

    img.src = imageSrc;
  });
};
