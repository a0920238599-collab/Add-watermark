
import React from 'react';
import { SKUData } from '../types';

interface SKUCardProps {
  data: SKUData;
}

const SKUCard: React.FC<SKUCardProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100 overflow-hidden flex flex-col">
      <div className="p-4 bg-gray-50 border-b border-gray-100">
        <h3 className="font-bold text-gray-800 truncate" title={data.sku}>
          SKU: {data.sku}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          共 {data.allImages.length} 张图片 (1张主图, {data.subImages.length}张副图)
        </p>
      </div>
      
      <div className="p-4 flex-1">
        <div className="grid grid-cols-4 gap-2">
          {data.allImages.map((url, idx) => (
            <div 
              key={idx} 
              className={`relative aspect-square rounded-md overflow-hidden border ${idx === 0 ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-200'}`}
            >
              <img 
                src={url} 
                alt={`${data.sku}_${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-[10px] text-white text-center py-0.5">
                _{idx + 1}
              </div>
              {idx === 0 && (
                <div className="absolute top-0 right-0 bg-blue-600 text-white text-[8px] px-1 font-bold rounded-bl">
                  主
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SKUCard;
