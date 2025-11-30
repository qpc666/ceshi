import React, { useState } from 'react';
import { X, Upload, FileText, CheckCircle, Loader2, Folder, Calendar } from 'lucide-react';
import { YEARS } from '../constants';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File, year: number, description: string) => Promise<void>;
  currentCategoryName: string;
  initialYear: number;
}

export const UploadModal: React.FC<UploadModalProps> = ({ 
  isOpen, 
  onClose, 
  onUpload, 
  currentCategoryName,
  initialYear
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [year, setYear] = useState<number>(initialYear);
  const [description, setDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    try {
        await onUpload(file, year, description);
        setFile(null);
        setDescription('');
        onClose();
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-white/20">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <div>
             <h2 className="text-xl font-bold text-slate-800">文件归档</h2>
             <p className="text-xs text-slate-400 mt-1">将文件上传至指定档案目录</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category Context */}
          <div className="bg-blue-50/50 border border-blue-100 px-4 py-3 rounded-xl flex items-center gap-3 text-blue-800">
            <div className="bg-blue-100 p-2 rounded-lg">
                <Folder size={18} className="text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="text-xs text-blue-500 uppercase font-bold tracking-wide mb-0.5">当前归档位置</div>
                <div className="font-semibold truncate">{currentCategoryName}</div>
            </div>
          </div>

          {/* File Drop Zone */}
          <div 
            className={`
              relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer group
              ${isDragging ? 'border-blue-500 bg-blue-50/50 scale-[1.02]' : 'border-slate-200 hover:bg-slate-50 hover:border-blue-300'}
              ${file ? 'bg-emerald-50 border-emerald-200' : ''}
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput')?.click()}
          >
            <input 
              id="fileInput" 
              type="file" 
              className="hidden" 
              onChange={handleFileChange} 
            />
            
            {file ? (
              <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3 shadow-sm">
                    <CheckCircle size={32} />
                </div>
                <p className="font-bold text-slate-800 truncate max-w-full px-4">{file.name}</p>
                <p className="text-sm text-emerald-600 mt-1 font-medium">{(file.size / 1024).toFixed(1)} KB - 准备就绪</p>
                <p className="text-xs text-slate-400 mt-2 hover:text-slate-600 underline">点击更换文件</p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-slate-500 group-hover:text-blue-600 transition-colors">
                <div className="w-16 h-16 bg-slate-100 group-hover:bg-blue-100 rounded-full flex items-center justify-center mb-3 transition-colors">
                    <Upload size={32} className="text-slate-400 group-hover:text-blue-500" />
                </div>
                <p className="font-semibold text-lg">点击或拖拽文件</p>
                <p className="text-xs text-slate-400 mt-2">支持 PDF, Word, Excel, 图片等常见格式</p>
              </div>
            )}
          </div>

          {/* Meta Data Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <Calendar size={14} className="text-slate-400" />
                  归档年份
              </label>
              <div className="relative">
                  <select 
                    value={year} 
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none cursor-pointer hover:border-slate-400 transition-colors"
                  >
                    {YEARS.map(y => (
                      <option key={y} value={y}>{y} 年</option>
                    ))}
                  </select>
                  {/* Custom arrow could go here but native is fine for now */}
              </div>
            </div>
            <div className="col-span-1 md:col-span-2 space-y-1.5">
               <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                   <FileText size={14} className="text-slate-400" />
                   文件备注 <span className="text-slate-400 font-normal text-xs ml-auto">(选填)</span>
               </label>
               <input 
                 type="text" 
                 value={description}
                 onChange={(e) => setDescription(e.target.value)}
                 placeholder="例如: 关于XX会议的纪要..."
                 className="w-full rounded-xl border border-slate-300 py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
               />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex justify-end gap-3 border-t border-slate-50">
            <button 
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-sm font-medium transition-colors"
            >
              取消
            </button>
            <button 
              type="submit"
              disabled={!file || isUploading}
              className={`
                px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all shadow-lg shadow-blue-200 flex items-center gap-2
                ${!file || isUploading 
                    ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                    : 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0'}
              `}
            >
              {isUploading && <Loader2 size={16} className="animate-spin" />}
              {isUploading ? '正在归档...' : '确认归档'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};