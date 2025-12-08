import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from './Sidebar.js';
import TopBar from './TopBar.js';
import MarkdownViewer from './MarkdownViewer.js';
import type { FileNode } from '../../shared/types/fileTree.js';
import { applyTheme, themeOptions, ThemeId } from '../styles/themes.js';
import { getFileTypeFromPath, isSupportedFile, type SupportedFileType } from '../utils/fileTypes.js';
import styles from './AppShell.module.css';

type ViewerState = 'empty' | 'idle' | 'content' | 'error' | 'info';

function AppShell() {
  const [rootPath, setRootPath] = useState<string | null>(null);
  const [tree, setTree] = useState<FileNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState('');
  const [fileType, setFileType] = useState<SupportedFileType | null>(null);
  const [viewerState, setViewerState] = useState<ViewerState>('empty');
  const [message, setMessage] = useState('Seleccioná una carpeta para explorar tus Cajas Negras.');
  const [themeId, setThemeId] = useState<ThemeId>('darkLunar');

  useEffect(() => {
    applyTheme(themeId);
  }, [themeId]);

  const handleOpenFolder = useCallback(async () => {
    const folder = await window.catcrates.openFolder();
    if (!folder) return;
    setRootPath(folder);
    const treeNodes = await window.catcrates.readDirTree(folder);
    setTree(treeNodes);
    setSelectedFile(null);
    setFileContent('');
    setFileType(null);
    setViewerState('info');
    setMessage('Elegí un archivo .md, .txt o .yaml para leerlo en modo Canvas.');
  }, []);

  const handleSelectFile = useCallback(
    async (filePath: string) => {
      setSelectedFile(filePath);
      if (!isSupportedFile(filePath)) {
        setFileContent('');
        setFileType(null);
        setViewerState('error');
        setMessage('Esta versión soporta .md, .txt y .yaml. Elegí uno de esos formatos.');
        return;
      }

      const detectedType = getFileTypeFromPath(filePath);
      if (!detectedType) return;
      try {
        const content = await window.catcrates.readFile(filePath);
        setFileContent(content);
        setFileType(detectedType);
        setViewerState('content');
      } catch (error) {
        console.error(error);
        setFileContent('');
        setFileType(null);
        setViewerState('error');
        setMessage('No pudimos leer este archivo. ¿Tiene permisos?');
      }
    },
    []
  );

  const heading = useMemo(() => {
    if (viewerState === 'empty') return 'CatCrates';
    if (viewerState === 'content') return selectedFile ? selectedFile.split(/[\\/]/).pop() ?? 'Archivo' : 'Archivo';
    return 'Hola, viajera estelar';
  }, [viewerState, selectedFile]);

  return (
    <div className={styles.appShell}>
      <TopBar
        onOpenFolder={handleOpenFolder}
        rootPath={rootPath}
        themeId={themeId}
        themeOptions={themeOptions}
        onThemeChange={setThemeId}
      />
      <div className={styles.body}>
        <Sidebar
          fileTree={tree}
          onSelectFile={handleSelectFile}
          selectedPath={selectedFile}
          emptyLabel={rootPath ? 'Esta carpeta está vacía' : 'Abrí una carpeta para explorar'}
        />
        <main className={styles.viewerArea}>
          <div className={styles.viewerInner}>
            <MarkdownViewer
              state={viewerState}
              title={heading}
              message={message}
              content={fileContent}
              fileType={fileType}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppShell;
