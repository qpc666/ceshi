
export interface CategoryNode {
  id: string;
  name: string;
  children?: CategoryNode[];
}

export interface FileRecord {
  id: string;
  name: string;
  size: number; // in bytes
  type: string;
  uploadDate: string;
  year: number;
  categoryId: string; // Matches the ID of the CategoryNode
  categoryPath: string[]; // Readable path for display, e.g., ["优抚优待", "慰问", "春节慰问"]
  description?: string;
}

export type ViewMode = 'grid' | 'list';

export interface UploadFormData {
  file: File | null;
  year: number;
  description: string;
}

// Interface for the Electron Bridge
export interface ElectronAPI {
  loadData: () => Promise<FileRecord[]>;
  saveData: (data: FileRecord[]) => Promise<boolean>;
  onDataUpdate: (callback: (event: any, data: FileRecord[]) => void) => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
