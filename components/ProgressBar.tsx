
import React from 'react';

interface ProgressBarProps {
  current: number;
  total: number;
  status: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ current, total, status }) => {
  const percentage = Math.round((current / total) * 100) || 0;

  return (
    <div className="w-full bg-white p-4 rounded-lg shadow-sm mb-6 border border-blue-100">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-blue-700">{status}</span>
        <span className="text-sm font-bold text-blue-700">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div 
          className="bg-blue-600 h-3 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <div className="mt-2 text-xs text-gray-500 text-right">
        {current} / {total}
      </div>
    </div>
  );
};

export default ProgressBar;
