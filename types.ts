
export interface SKUData {
  sku: string;
  mainImage: string;
  subImages: string[];
  allImages: string[];
}

export interface ExportProgress {
  current: number;
  total: number;
  status: string;
}
