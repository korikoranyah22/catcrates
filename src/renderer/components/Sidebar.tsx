import type { FileNode } from '../../shared/types/fileTree.js';
import FileTree from './FileTree.js';
import styles from './Sidebar.module.css';

interface SidebarProps {
  fileTree: FileNode[];
  onSelectNode: (path: string, type: FileNode['type']) => void;
  selectedPath: string | null;
  emptyLabel?: string;
  className?: string;
}

function Sidebar({ fileTree, onSelectNode, selectedPath, emptyLabel, className }: SidebarProps) {
  const hasNodes = fileTree.length > 0;
  return (
    <aside className={`${styles.sidebar} ${className ?? ''}`}>
      <div className={styles.sidebarHeader}>
        <span className={styles.sidebarTitle}>Cajas</span>
      </div>
      <div className={styles.treeContainer}>
        {hasNodes ? (
          fileTree.map((node) => (
            <FileTree key={node.path} node={node} onSelectNode={onSelectNode} selectedPath={selectedPath} />
          ))
        ) : (
          <div className={styles.empty}>{emptyLabel || 'Sin archivos'}</div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
