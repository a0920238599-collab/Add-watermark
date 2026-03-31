
import React, { useState } from 'react';
import { SKUData, ExportProgress } from './types';
import { parseExcelFile } from './services/excelParser';
import { exportImagesToZip } from './services/zipExporter';
import SKUCard from './components/SKUCard';
import ProgressBar from './components/ProgressBar';

const App: React.FC = () => {
  const [data, setData] = useState<SKUData[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasUploaded, setHasUploaded] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setError(null);
    setHasUploaded(true);
    setData([]);

    try {
      const parsedData = await parseExcelFile(file);
      if (parsedData.length === 0) {
        setError("未能从表格中提取到有效数据。请检查：1. 是否包含名为 SKU、主图、副图的列；2. 图片地址是否以 http 开头；3. 表格是否为空。");
      }
      setData(parsedData);
    } catch (err) {
      setError("解析文件失败，请确保上传的是有效的 Excel 或 CSV 文件。");
      console.error(err);
    } finally {
      setIsParsing(false);
      // 重置 input，允许重新上传同一个文件
      event.target.value = '';
    }
  };

  const handleExport = async () => {
    if (data.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    try {
      await exportImagesToZip(data, (p) => setProgress(p));
    } catch (err) {
      setError("部分图片导出失败。常见原因：图片服务器禁用了跨域访问 (CORS)。");
      console.error(err);
    } finally {
      setIsExporting(false);
      setProgress(null);
    }
  };

  const resetData = () => {
    setData([]);
    setError(null);
    setHasUploaded(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          SKU 图片管理助手
        </h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
          上传包含 SKU 和图片 URL 的表格，按顺序命名并打包下载。
        </p>
      </header>

      {/* Upload Section */}
      {!hasUploaded || (data.length === 0 && !isParsing) ? (
        <div className="max-w-xl mx-auto">
          <label className="flex flex-col items-center px-8 py-12 bg-white text-blue rounded-2xl shadow-lg tracking-wide border-2 border-dashed border-blue-200 cursor-pointer hover:bg-blue-50 hover:border-blue-400 transition-all duration-300">
            <svg className="w-12 h-12 text-blue-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
            </svg>
            <span className="text-xl font-semibold text-gray-700">点击上传表格 (Excel/CSV)</span>
            <span className="mt-2 text-sm text-gray-400 text-center">系统会自动识别列：SKU、主图、副图<br/>(副图支持在单元格内换行放置多个链接)</span>
            <input type='file' className="hidden" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} disabled={isParsing} />
          </label>
          
          {error && (
            <div className="mt-6 p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-xl text-sm">
              <div className="flex items-center gap-2 mb-2 font-bold">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                解析提示
              </div>
              <p>{error}</p>
            </div>
          )}
        </div>
      ) : null}

      {isParsing && (
        <div className="mt-10 flex flex-col items-center justify-center text-blue-600">
          <svg className="animate-spin h-10 w-10 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="font-medium">正在深度解析表格内容...</p>
        </div>
      )}

      {data.length > 0 && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-4 z-10 bg-gray-50/95 backdrop-blur py-3 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-bold">
                成功识别 {data.length} 条有效数据
              </span>
              <button 
                onClick={resetData}
                className="text-sm text-gray-500 hover:text-blue-600 transition-colors"
              >
                更换文件
              </button>
            </div>
            
            <button
              onClick={handleExport}
              disabled={isExporting}
              className={`flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-bold text-white shadow-lg transform transition-all active:scale-95 ${
                isExporting 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isExporting ? "正在准备导出..." : "打包导出全部图片"}
            </button>
          </div>

          {progress && (
            <ProgressBar 
              current={progress.current} 
              total={progress.total} 
              status={progress.status} 
            />
          )}

          {/* Grid Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((item, index) => (
              <SKUCard key={index} data={item} />
            ))}
          </div>
        </div>
      )}

      {/* Footer Instructions */}
      <footer className="mt-20 py-8 border-t border-gray-200 text-center text-gray-400 text-sm">
        <p>支持格式：Excel (.xlsx, .xls), CSV | 副图解析：支持单元格内换行链接</p>
      </footer>
    </div>
  );
};

export default App;
