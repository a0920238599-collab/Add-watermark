
import { SKUData, ExportProgress } from '../types';

declare const JSZip: any;
declare const saveAs: any;

export const exportImagesToZip = async (
  data: SKUData[], 
  onProgress: (p: ExportProgress) => void
) => {
  const zip = new JSZip();
  const totalImages = data.reduce((acc, item) => acc + item.allImages.length, 0);
  let processedCount = 0;

  for (const item of data) {
    const skuFolder = zip.folder(item.sku);
    
    for (let i = 0; i < item.allImages.length; i++) {
      const url = item.allImages[i];
      const fileName = `${item.sku}_${i + 1}`;
      
      try {
        onProgress({
          current: processedCount,
          total: totalImages,
          status: `正在下载 ${item.sku} 的第 ${i + 1} 张图片...`
        });

        const response = await fetch(url);
        if (!response.ok) throw new Error('Download failed');
        const blob = await response.blob();
        
        // 尝试从 Blob 或 URL 获取后缀，默认 .jpg
        let ext = 'jpg';
        const contentType = blob.type;
        if (contentType.includes('png')) ext = 'png';
        if (contentType.includes('webp')) ext = 'webp';
        if (contentType.includes('gif')) ext = 'gif';

        skuFolder.file(`${fileName}.${ext}`, blob);
      } catch (err) {
        console.error(`Failed to download ${url}`, err);
        // 如果下载失败，可以记录或者跳过
      }
      
      processedCount++;
    }
  }

  onProgress({
    current: totalImages,
    total: totalImages,
    status: '正在打包成 ZIP 文件...'
  });

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `sku_images_${new Date().getTime()}.zip`);
};
