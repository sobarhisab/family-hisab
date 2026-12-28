export async function autoCropImage(file: File): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve({ blob: file, dataUrl: url }); return; }
      const maxW = 1200;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const cornerIdx = [0, (canvas.width - 1) * 4, (canvas.height - 1) * canvas.width * 4, (canvas.width * canvas.height - 1) * 4];
      let bgR = 0, bgG = 0, bgB = 0;
      cornerIdx.forEach(i => { bgR += data[i]; bgG += data[i + 1]; bgB += data[i + 2]; });
      bgR /= 4; bgG /= 4; bgB /= 4;
      const threshold = 45;
      let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0;
      for (let y = 0; y < canvas.height; y += 2) {
        for (let x = 0; x < canvas.width; x += 2) {
          const i = (y * canvas.width + x) * 4;
          const diff = Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB);
          if (diff > threshold) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) { minX = 0; minY = 0; maxX = canvas.width; maxY = canvas.height; }
      const pad = 10;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(canvas.width, maxX + pad);
      maxY = Math.min(canvas.height, maxY + pad);
      const cropW = maxX - minX;
      const cropH = maxY - minY;
      const cropped = document.createElement('canvas');
      cropped.width = cropW;
      cropped.height = cropH;
      const cctx = cropped.getContext('2d');
      if (!cctx) { resolve({ blob: file, dataUrl: url }); return; }
      cctx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
      cropped.toBlob((blob) => {
        if (!blob) { resolve({ blob: file, dataUrl: url }); return; }
        resolve({ blob, dataUrl: URL.createObjectURL(blob) });
      }, 'image/jpeg', 0.8);
    };
    img.onerror = () => resolve({ blob: file, dataUrl: url });
    img.src = url;
  });
}
