
import { FileRecord } from '../types';

const STORAGE_KEY = 'hubei_team_files_v1';

// --- Helper for Web Mode (LocalStorage) ---
const getWebFiles = (): FileRecord[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading from local storage", error);
    return [];
  }
};

// --- Public API ---

export const getFiles = async (): Promise<FileRecord[]> => {
  // 1. Check if running in Electron (EXE mode)
  if (window.electronAPI) {
    try {
      const data = await window.electronAPI.loadData();
      return data || [];
    } catch (e) {
      console.error("Failed to load from file system", e);
      return [];
    }
  }
  
  // 2. Fallback to Web Mode
  return getWebFiles();
};

export const saveFile = async (fileRecord: FileRecord, currentFiles: FileRecord[]): Promise<FileRecord[]> => {
  const newFiles = [...currentFiles, fileRecord];
  
  if (window.electronAPI) {
    // Save to disk
    await window.electronAPI.saveData(newFiles);
  } else {
    // Save to browser cache
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newFiles));
  }
  
  return newFiles;
};

export const deleteFile = async (fileId: string, currentFiles: FileRecord[]): Promise<FileRecord[]> => {
  const newFiles = currentFiles.filter(f => f.id !== fileId);
  
  if (window.electronAPI) {
    await window.electronAPI.saveData(newFiles);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newFiles));
  }
  
  return newFiles;
};

// Mock function to simulate file upload latency
export const simulateUpload = async (file: File): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(resolve, 600);
  });
};

// Export all data as a JSON string (For Web Mode Manual Backup)
export const exportAllData = (files: FileRecord[]): string => {
  return JSON.stringify(files, null, 2);
};

// Import data from a JSON string (For Web Mode Manual Restore)
export const importAllData = (jsonString: string): FileRecord[] | null => {
  try {
    const parsed = JSON.parse(jsonString);
    if (Array.isArray(parsed)) {
      // If in Web Mode, persist immediately
      if (!window.electronAPI) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      } else {
        window.electronAPI.saveData(parsed);
      }
      return parsed;
    }
    return null;
  } catch (e) {
    console.error("Import failed", e);
    return null;
  }
};
