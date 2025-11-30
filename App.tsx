
import React, { useEffect, useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { UploadModal } from './components/UploadModal';
import { LoginScreen } from './components/LoginScreen';
import { DIRECTORY_STRUCTURE, YEARS } from './constants';
import { CategoryNode, FileRecord, ViewMode } from './types';
import { getFiles, saveFile, deleteFile, simulateUpload, exportAllData, importAllData } from './services/storageService';
import { 
  Search, 
  Plus, 
  Grid, 
  List, 
  File as FileIcon, 
  Calendar, 
  Download, 
  Trash2, 
  FolderOpen, 
  Home, 
  FileText,
  Image as ImageIcon,
  Filter,
  ChevronRight,
  ChevronDown,
  Clock,
  HardDrive
} from 'lucide-react';

const App: React.FC = () => {
  // -- Auth State --
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // -- Data State --
  const [selectedCategory, setSelectedCategory] = useState<CategoryNode | null>(null);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // -- Initial Load --
  useEffect(() => {
    if (!isAuthenticated) return;

    const initData = async () => {
        setIsLoading(true);
        const loadedFiles = await getFiles();
        setFiles(loadedFiles);
        setIsLoading(false);
    };
    
    initData();
    
    // Select default category (first one) if not already selected
    if (!selectedCategory && DIRECTORY_STRUCTURE.length > 0) {
        setSelectedCategory(DIRECTORY_STRUCTURE[0]);
        setCurrentPath([DIRECTORY_STRUCTURE[0].name]);
    }
  }, [isAuthenticated]);

  // -- Derived State --
  const filteredFiles = useMemo(() => {
    if (!selectedCategory) return [];

    let filtered = files.filter(f => {
      if (f.categoryId !== selectedCategory.id) return false;
      if (f.year !== selectedYear) return false;
      return true;
    });

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(f => f.name.toLowerCase().includes(q));
    }

    return filtered;
  }, [files, selectedCategory, selectedYear, searchQuery]);

  // -- Handlers --
  const handleCategorySelect = (node: CategoryNode, path: string[]) => {
    setSelectedCategory(node);
    setCurrentPath(path);
    setSearchQuery(''); 
  };

  const handleUpload = async (file: File, year: number, description: string) => {
    if (!selectedCategory) return;

    await simulateUpload(file);

    const newFile: FileRecord = {
      id: Date.now().toString(),
      name: file.name,
      size: file.size,
      type: file.type || 'unknown',
      uploadDate: new Date().toISOString(),
      year: year,
      categoryId: selectedCategory.id,
      categoryPath: currentPath,
      description
    };

    // Pass current files to saveFile to handle update logic
    const updatedFiles = await saveFile(newFile, files);
    setFiles(updatedFiles);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('确定要删除这个文件吗？')) {
      const updatedFiles = await deleteFile(id, files);
      setFiles(updatedFiles);
    }
  };

  // -- Backup / Restore Handlers (Web Mode) --
  const handleExportData = () => {
      const dataStr = exportAllData(files);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hubei_files_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  };

  const handleImportData = (file: File) => {
      if (!window.confirm('导入备份将覆盖当前所有数据，确定要继续吗？')) {
          return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
          const content = e.target?.result as string;
          if (content) {
              const newFiles = importAllData(content);
              if (newFiles) {
                  setFiles(newFiles);
                  alert('数据恢复成功！');
              } else {
                  alert('数据恢复失败：文件格式不正确');
              }
          }
      };
      reader.readAsText(file);
  };

  // -- Render Helpers --
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const FileTypeIcon = ({ type, className = "" }: { type: string, className?: string }) => {
    const baseClass = `rounded-lg flex items-center justify-center ${className}`;
    
    if (type.includes('image')) {
        return <div className={`${baseClass} bg-purple-100 text-purple-600`}><ImageIcon size={20} /></div>;
    }
    if (type.includes('pdf')) {
        return <div className={`${baseClass} bg-red-100 text-red-600`}><FileText size={20} /></div>;
    }
    if (type.includes('sheet') || type.includes('excel') || type.includes('spreadsheet')) {
        return <div className={`${baseClass} bg-emerald-100 text-emerald-600`}><FileText size={20} /></div>;
    }
    if (type.includes('word') || type.includes('document')) {
        return <div className={`${baseClass} bg-blue-100 text-blue-600`}><FileText size={20} /></div>;
    }
    
    return <div className={`${baseClass} bg-slate-100 text-slate-500`}><FileIcon size={20} /></div>;
  };

  // -- Auth Check --
  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  // -- Loading State --
  if (isLoading) {
      return (
          <div className="h-screen w-full flex items-center justify-center bg-slate-100 text-slate-500 gap-3">
              <div className="animate-spin h-5 w-5 border-2 border-party-600 border-t-transparent rounded-full"></div>
              <span className="text-sm font-medium">正在加载档案数据库...</span>
          </div>
      );
  }

  return (
    <div className="flex h-screen bg-slate-100 font-sans">
      <Sidebar 
        structure={DIRECTORY_STRUCTURE} 
        selectedCategoryId={selectedCategory?.id || null}
        onSelectCategory={handleCategorySelect}
        onExportData={handleExportData}
        onImportData={handleImportData}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-200 shadow-sm z-10 px-8 h-18 shrink-0 flex items-center justify-between draggable">
           {/* Breadcrumbs */}
           <div className="flex flex-col justify-center">
               <div className="flex items-center text-sm text-slate-500 mb-0.5">
                    <Home size={14} className="mr-2 opacity-70" />
                    {currentPath.map((segment, idx) => (
                        <React.Fragment key={idx}>
                            <ChevronRight size={14} className="mx-1 opacity-50" />
                            <span className={`${idx === currentPath.length - 1 ? 'text-slate-800 font-semibold' : 'hover:text-blue-600 cursor-pointer transition-colors'}`}>
                                {segment}
                            </span>
                        </React.Fragment>
                    ))}
               </div>
               <div className="text-[10px] text-slate-400 font-medium flex items-center gap-2">
                   <span>ID: {selectedCategory?.id}</span>
                   <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                   <span>{filteredFiles.length} 个文件</span>
               </div>
           </div>

           <div className="flex items-center gap-5 no-drag">
               {/* Search */}
               <div className="relative group">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                   <input 
                      type="text" 
                      placeholder="搜索文件..." 
                      className="pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-64 transition-all shadow-sm"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                   />
               </div>
               
               <div className="h-8 w-[1px] bg-slate-200"></div>

               <div className="flex items-center bg-slate-100 rounded-lg p-1 shadow-inner">
                   <button 
                     onClick={() => setViewMode('list')}
                     className={`p-1.5 rounded-md transition-all duration-200 ${viewMode === 'list' ? 'bg-white shadow text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                   >
                       <List size={18} strokeWidth={2.5} />
                   </button>
                   <button 
                     onClick={() => setViewMode('grid')}
                     className={`p-1.5 rounded-md transition-all duration-200 ${viewMode === 'grid' ? 'bg-white shadow text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                   >
                       <Grid size={18} strokeWidth={2.5} />
                   </button>
               </div>
           </div>
        </header>

        {/* Filter Bar */}
        <div className="px-8 py-5 flex items-center justify-between shrink-0">
             <div className="flex items-center gap-4">
                 <div className="relative">
                     <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-blue-600">
                        <Calendar size={18} />
                     </div>
                     <select 
                        className="appearance-none bg-white pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 shadow-sm text-sm font-semibold text-slate-700 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                     >
                         {YEARS.map(y => (
                             <option key={y} value={y}>{y} 年度归档</option>
                         ))}
                     </select>
                     <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <ChevronDown size={14} strokeWidth={3} />
                     </div>
                 </div>

                 {searchQuery && (
                    <div className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-medium border border-amber-100 flex items-center gap-1">
                        <Filter size={12} />
                        正在筛选: "{searchQuery}"
                    </div>
                 )}
             </div>

             <button 
                onClick={() => setIsUploadModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-blue-200 flex items-center gap-2 transition-all transform active:scale-95 hover:-translate-y-0.5"
             >
                 <div className="bg-white/20 p-0.5 rounded">
                    <Plus size={16} strokeWidth={3} />
                 </div>
                 上传新文件
             </button>
        </div>

        {/* Main File Area */}
        <main className="flex-1 overflow-y-auto px-8 pb-8">
            {filteredFiles.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-white/50 rounded-3xl border-2 border-dashed border-slate-200 m-1">
                    <div className="w-28 h-28 bg-blue-50 rounded-full flex items-center justify-center mb-6 animate-pulse">
                        <FolderOpen size={48} className="text-blue-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-700 mb-2">暂无文件归档</h3>
                    <p className="text-slate-500 text-center max-w-xs leading-relaxed mb-8">
                        <span className="font-semibold text-blue-600">{selectedYear}年</span> 的 “{selectedCategory?.name}” 目录当前为空。
                    </p>
                    <button 
                        onClick={() => setIsUploadModalOpen(true)}
                        className="px-6 py-2 rounded-full bg-white border border-slate-300 text-slate-600 font-medium hover:border-blue-500 hover:text-blue-600 transition-colors shadow-sm"
                    >
                        立即上传文件
                    </button>
                </div>
            ) : (
                <>
                    {viewMode === 'list' ? (
                        <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider font-semibold backdrop-blur-sm sticky top-0 z-10">
                                    <tr>
                                        <th className="px-6 py-4 font-medium w-[45%] border-b border-slate-200">文件名称</th>
                                        <th className="px-6 py-4 font-medium border-b border-slate-200">归档年份</th>
                                        <th className="px-6 py-4 font-medium border-b border-slate-200">文件大小</th>
                                        <th className="px-6 py-4 font-medium border-b border-slate-200">上传时间</th>
                                        <th className="px-6 py-4 font-medium border-b border-slate-200 text-right">操作</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredFiles.map((file) => (
                                        <tr key={file.id} className="group hover:bg-blue-50/30 transition-colors duration-150">
                                            <td className="px-6 py-4">
                                                <div className="flex items-start gap-4">
                                                    <FileTypeIcon type={file.type} className="w-10 h-10 shrink-0" />
                                                    <div className="min-w-0 pt-0.5">
                                                        <div className="font-semibold text-slate-700 truncate pr-4 text-sm leading-tight mb-0.5 group-hover:text-blue-700 transition-colors">{file.name}</div>
                                                        {file.description && (
                                                            <div className="text-xs text-slate-400 truncate pr-4">{file.description}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                                    {file.year}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-sm text-slate-500 font-mono">
                                                    <HardDrive size={12} className="opacity-50" />
                                                    {formatSize(file.size)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                                    <Clock size={12} className="opacity-50" />
                                                    {new Date(file.uploadDate).toLocaleDateString('zh-CN')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                                                    <button className="p-2 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors" title="下载">
                                                        <Download size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(file.id)}
                                                        className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors" 
                                                        title="删除"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {filteredFiles.map((file) => (
                                <div key={file.id} className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all duration-300 flex flex-col overflow-hidden relative top-0 hover:-top-1">
                                     {/* Action Overlay */}
                                     <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-1">
                                         <button className="p-1.5 bg-white/90 backdrop-blur text-slate-500 hover:text-blue-600 rounded-md shadow-sm border border-slate-200 hover:border-blue-300">
                                             <Download size={14} />
                                         </button>
                                         <button onClick={() => handleDelete(file.id)} className="p-1.5 bg-white/90 backdrop-blur text-slate-500 hover:text-red-600 rounded-md shadow-sm border border-slate-200 hover:border-red-300">
                                             <Trash2 size={14} />
                                         </button>
                                     </div>

                                     <div className="h-32 bg-slate-50/50 flex items-center justify-center border-b border-slate-100 group-hover:bg-blue-50/30 transition-colors">
                                         <FileTypeIcon type={file.type} className="w-14 h-14 !bg-white shadow-sm !text-slate-600 scale-100 group-hover:scale-110 transition-transform duration-300" />
                                     </div>
                                     
                                     <div className="p-4 flex flex-col flex-1">
                                         <h4 className="font-semibold text-slate-700 text-sm truncate mb-1" title={file.name}>{file.name}</h4>
                                         <p className="text-xs text-slate-400 mb-3 truncate">{file.description || '无备注'}</p>
                                         
                                         <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-50">
                                             <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{formatSize(file.size)}</span>
                                             <span className="text-[10px] text-slate-400">{new Date(file.uploadDate).toLocaleDateString('zh-CN')}</span>
                                         </div>
                                     </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </main>

        <UploadModal 
            isOpen={isUploadModalOpen} 
            onClose={() => setIsUploadModalOpen(false)}
            onUpload={handleUpload}
            currentCategoryName={selectedCategory?.name || ''}
            initialYear={selectedYear}
        />
      </div>
    </div>
  );
};

export default App;
