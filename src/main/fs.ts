import { promises as fs } from 'fs';
import path from 'path';
import { FileNode } from '../shared/types/fileTree.js';

async function walkDirectory(currentPath: string): Promise<FileNode> {
  const stats = await fs.stat(currentPath);
  const node: FileNode = {
    name: path.basename(currentPath),
    path: currentPath,
    type: stats.isDirectory() ? 'directory' : 'file',
  };

  if (stats.isDirectory()) {
    const entries = await fs.readdir(currentPath);
    const children = await Promise.all(entries.map((entry) => walkDirectory(path.join(currentPath, entry))));
    node.children = children.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'directory' ? -1 : 1;
    });
  }

  return node;
}

export async function readDirectoryTree(rootPath: string): Promise<FileNode[]> {
  const rootNode = await walkDirectory(rootPath);
  if (rootNode.type === 'directory' && rootNode.children) {
    return rootNode.children;
  }
  return [rootNode];
}

export async function readFileContent(filePath: string): Promise<string> {
  return fs.readFile(filePath, 'utf-8');
}
