import { useState } from 'react';
import type { FileNode } from '../../shared/types/fileTree.js';
import { getFileTypeFromPath } from '../utils/fileTypes.js';
import styles from './FileTree.module.css';

interface FileTreeProps {
  node: FileNode;
  onSelectFile: (path: string) => void;
  selectedPath: string | null;
}

function FileTree({ node, onSelectFile, selectedPath }: FileTreeProps) {
  const [expanded, setExpanded] = useState(true);
  const isDirectory = node.type === 'directory';
  const fileType = isDirectory ? null : getFileTypeFromPath(node.name);
  const isSelected = selectedPath === node.path;

  const handleClick = () => {
    if (isDirectory) {
      setExpanded((prev) => !prev);
    } else {
      onSelectFile(node.path);
    }
  };

  const icon = isDirectory
    ? '📁'
    : fileType === 'markdown'
      ? '📦'
      : fileType === 'yaml'
        ? '📜'
        : fileType === 'json'
          ? '🧩'
          : fileType === 'python'
            ? '🐍'
            : '📄';

  return (
    <div className={styles.node}>
      <div
        className={`${styles.entry} ${isSelected ? styles.selected : ''}`}
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(event) => {
          if (event.key === 'Enter') handleClick();
        }}
      >
        <span className={styles.icon}>{icon}</span>
        <span className={styles.name}>{node.name}</span>
      </div>
      {isDirectory && expanded && node.children && node.children.length > 0 && (
        <div className={styles.children}>
          {node.children.map((child) => (
            <FileTree key={child.path} node={child} onSelectFile={onSelectFile} selectedPath={selectedPath} />
          ))}
        </div>
      )}
    </div>
  );
}

export default FileTree;
