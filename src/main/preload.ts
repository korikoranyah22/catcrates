import { contextBridge, ipcRenderer } from 'electron';
import { FileNode } from '../shared/types/fileTree.js';

export interface CatCratesAPI {
  openFolder: () => Promise<string | null>;
  readDirTree: (rootPath: string) => Promise<FileNode[]>;
  readFile: (filePath: string) => Promise<string>;
  readImageDataUrl: (filePath: string) => Promise<string>;
}

const api: CatCratesAPI = {
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  readDirTree: (rootPath) => ipcRenderer.invoke('fs:readDirTree', rootPath),
  readFile: (filePath) => ipcRenderer.invoke('fs:readFile', filePath),
  readImageDataUrl: (filePath) => ipcRenderer.invoke('fs:readImageDataUrl', filePath),
};

contextBridge.exposeInMainWorld('catcrates', api);
