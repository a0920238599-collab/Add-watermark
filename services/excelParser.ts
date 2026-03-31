
import { SKUData } from '../types';

// Declare XLSX for TS
declare const XLSX: any;

/**
 * 寻找最佳匹配列名的辅助函数
 */
const findBestColumn = (headers: string[], keywords: string[], excludeKeywords: string[] = []): string | undefined => {
  return headers.find(h => {
    const lowerH = h.toLowerCase();
    const matchesKeyword = keywords.some(k => lowerH.includes(k.toLowerCase()));
    const matchesExclude = excludeKeywords.some(k => lowerH.includes(k.toLowerCase()));
    return matchesKeyword && !matchesExclude;
  });
};

export const parseExcelFile = (file: File): Promise<SKUData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // 获取所有行
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        if (jsonData.length === 0) {
          resolve([]);
          return;
        }

        // 获取表头（第一行的键）
        const headers = Object.keys(jsonData[0]);
        console.log("检测到表格列名:", headers);

        // 自动匹配列
        const skuKey = findBestColumn(headers, ['sku', '编码', '货号', 'id', '物料']);
        const mainImageKey = findBestColumn(headers, ['主图', 'main', '图片1', 'image'], ['副', 'sub']);
        const subImagesKey = findBestColumn(headers, ['副图', 'sub', '轮播', 'gallery', '详情', '其它图', '其他图']);

        console.log("自动匹配结果 -> SKU列:", skuKey, "主图列:", mainImageKey, "副图列:", subImagesKey);

        if (!skuKey) {
          console.error("未找到有效的 SKU 列");
          resolve([]);
          return;
        }

        const parsedData: SKUData[] = jsonData.map((row: any) => {
          const sku = row[skuKey!] ? String(row[skuKey!]).trim() : '';
          const mainImage = mainImageKey ? (row[mainImageKey] || '') : '';
          const subImagesRaw = subImagesKey ? (row[subImagesKey] || '') : '';

          // 处理副图：按换行符分割并过滤空行
          const subImages = typeof subImagesRaw === 'string' 
            ? subImagesRaw.split(/\r?\n/).map(url => url.trim()).filter(url => url.length > 0 && url.startsWith('http'))
            : [];

          // 确保主图也是有效的 URL
          const validMainImage = (typeof mainImage === 'string' && mainImage.trim().startsWith('http')) ? mainImage.trim() : '';

          const allImages = [validMainImage, ...subImages].filter(url => url.length > 0);

          return {
            sku,
            mainImage: validMainImage,
            subImages,
            allImages
          };
        }).filter(item => item.sku && item.allImages.length > 0);

        resolve(parsedData);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};
