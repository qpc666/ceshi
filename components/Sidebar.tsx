
import React, { useState, useRef } from 'react';
import { Folder, FolderOpen, ChevronRight, ChevronDown, Shield, Star, FileText, Database, Download, Upload, Settings, HardDrive, Check } from 'lucide-react';
import { CategoryNode } from '../types';

interface SidebarProps {
  structure: CategoryNode[];
  selectedCategoryId: string | null;
  onSelectCategory: (node: CategoryNode, path: string[]) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
}

const SidebarItem: React.FC<{
  node: CategoryNode;
  depth: number;
  selectedCategoryId: string | null;
  onSelect: (node: CategoryNode, path: string[]) => void;
  parentPath: string[];
}> = ({ node, depth, selectedCategoryId, onSelect, parentPath }) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedCategoryId === node.id;
  const currentPath = [...parentPath, node.name];

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(node, currentPath);
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <div className="select-none">
      <div
        onClick={handleClick}
        className={`
          group flex items-center py-2.5 pr-4 cursor-pointer transition-all duration-200 border-l-[3px]
          ${isSelected 
            ? 'bg-blue-50 border-blue-600 text-blue-700' 
            : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
        `}
        style={{ paddingLeft: `${depth * 16 + 12}px` }}
      >
        <span 
            onClick={hasChildren ? handleToggle : undefined}
            className={`
                mr-2 p-0.5 rounded-md transition-colors
                ${hasChildren ? 'hover:bg-slate-200 text-slate-400' : 'invisible'}
            `}
        >
            {hasChildren && (
                isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
            )}
        </span>
        
        <span className={`mr-2.5 transition-colors ${isSelected ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-500'}`}>
          {hasChildren ? (
            isOpen ? <FolderOpen size={18} fill="currentColor" className="opacity-20" /> : <Folder size={18} fill="currentColor" className="opacity-20" />
          ) : (
             <FileText size={18} />
          )}
        </span>
        
        <span className={`text-sm font-medium truncate ${isSelected ? 'font-semibold' : ''}`}>
            {node.name}
        </span>
      </div>

      {hasChildren && isOpen && (
        <div className="ml-0">
          {node.children!.map((child) => (
            <SidebarItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedCategoryId={selectedCategoryId}
              onSelect={onSelect}
              parentPath={currentPath}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ 
    structure, 
    selectedCategoryId, 
    onSelectCategory,
    onExportData,
    onImportData
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDesktopMode = !!window.electronAPI;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          onImportData(e.target.files[0]);
          e.target.value = '';
      }
  };

  return (
    <div className="w-72 bg-white border-r border-slate-200 h-full flex flex-col shadow-xl z-10 flex-shrink-0">
      {/* Brand Header */}
      <div className="h-20 bg-gradient-to-r from-party-700 to-party-600 flex items-center px-5 shadow-md shrink-0 relative overflow-hidden draggable">
        <div className="absolute -right-6 -top-6 text-white/10">
            <Star size={100} />
        </div>
        <div className="flex items-center gap-3 z-10">
            <div className="bg-white/15 p-2 rounded-lg text-white backdrop-blur-sm shadow-inner border border-white/10">
                <Shield size={28} />
            </div>
            <div className="text-white">
                <h1 className="font-bold text-lg tracking-wide leading-none">湖北总队组教处</h1>
                <p className="text-xs text-red-100 mt-1 opacity-90 font-light">数字化档案管理中心</p>
            </div>
        </div>
      </div>
      
      {/* Navigation Tree */}
      <div className="flex-1 overflow-y-auto py-6 custom-scrollbar">
        <div className="px-6 mb-4 flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
            档案目录导航
        </div>
        <div className="space-y-0.5">
            {structure.map((node) => (
            <SidebarItem
                key={node.id}
                node={node}
                depth={0}
                selectedCategoryId={selectedCategoryId}
                onSelect={onSelectCategory}
                parentPath={[]}
            />
            ))}
        </div>
      </div>
      
      {/* Footer / System Tools */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex items-center gap-2 justify-between">
                 <div className="flex items-center gap-2">
                    <Settings size={12} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">数据管理</span>
                 </div>
                 {isDesktopMode && (
                     <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded flex items-center gap-1">
                         <HardDrive size={10} /> 本地模式
                     </span>
                 )}
             </div>
             
             <div className="p-2">
                 {isDesktopMode ? (
                     <div className="text-center py-2">
                         <div className="flex items-center justify-center gap-2 text-emerald-600 mb-1">
                             <Check size={16} />
                             <span className="text-sm font-semibold">数据自动同步</span>
                         </div>
                         <p className="text-[10px] text-slate-400">
                             文件已实时保存至 U 盘数据库
                         </p>
                     </div>
                 ) : (
                     <div className="grid grid-cols-2 gap-2">
                        <button 
                            onClick={onExportData}
                            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-colors group"
                        >
                            <div className="p-1.5 rounded-md bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                <Download size={16} />
                            </div>
                            <span className="text-[10px] font-medium">保存到U盘</span>
                        </button>
                        
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-colors group"
                        >
                            <div className="p-1.5 rounded-md bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                <Upload size={16} />
                            </div>
                            <span className="text-[10px] font-medium">从U盘读取</span>
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept=".json" 
                            onChange={handleFileChange}
                        />
                    </div>
                 )}
             </div>
        </div>
        <div className="mt-3 text-center">
             <p className="text-[10px] text-slate-400">内部保密系统 &copy; {new Date().getFullYear()}</p>
        </div>
      </div>
    </div>
  );
};
