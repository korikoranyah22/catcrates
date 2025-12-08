import { useCallback, useEffect, useMemo, useState, type MouseEvent as ReactMouseEvent } from 'react';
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
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth);
  const [forceMobileView, setForceMobileView] = useState(false);

  const isMobileViewport = viewportWidth < 880;
  const isMobile = isMobileViewport || forceMobileView;

  useEffect(() => {
    applyTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const handleToggleMobileView = useCallback(() => {
    setForceMobileView((prev) => !prev);
  }, []);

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
    setMessage('Elegí un archivo .md, .txt, .yaml, .json o .py para leerlo en modo Canvas.');
  }, []);

  const handleSelectFile = useCallback(
    async (filePath: string) => {
      setSelectedFile(filePath);
      if (!isSupportedFile(filePath)) {
        setFileContent('');
        setFileType(null);
        setViewerState('error');
        setMessage('Esta versión soporta .md, .txt, .yaml, .json y .py. Elegí uno de esos formatos.');
        if (isMobile) setSidebarOpen(false);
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
      } finally {
        if (isMobile) setSidebarOpen(false);
      }
    },
    [isMobile]
  );

  const heading = useMemo(() => {
    if (viewerState === 'empty') return 'CatCrates';
    if (viewerState === 'content') return selectedFile ? selectedFile.split(/[\\/]/).pop() ?? 'Archivo' : 'Archivo';
    return 'Hola, viajera estelar';
  }, [viewerState, selectedFile]);

  useEffect(() => {
    if (!isResizingSidebar) return;

    const handlePointerMove = (event: MouseEvent) => {
      const minWidth = 200;
      const maxWidth = Math.max(minWidth, viewportWidth - 320);
      const nextWidth = Math.min(Math.max(event.clientX, minWidth), maxWidth);
      setSidebarWidth(nextWidth);
    };

    const stopResizing = () => setIsResizingSidebar(false);

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', stopResizing);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizingSidebar, viewportWidth]);

  const handleStartResize = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsResizingSidebar(true);
  }, []);

  return (
    <div className={styles.appShell}>
      <TopBar
        onOpenFolder={handleOpenFolder}
        rootPath={rootPath}
        themeId={themeId}
        themeOptions={themeOptions}
        onThemeChange={setThemeId}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        isSidebarOpen={sidebarOpen}
        isMobile={isMobile}
        isMobileViewport={isMobileViewport}
        onToggleMobileView={handleToggleMobileView}
      />
      <div
        className={`${styles.body} ${isMobile ? styles.bodyMobile : ''}`}
        style={!isMobile ? { gridTemplateColumns: `${sidebarWidth}px 6px 1fr` } : undefined}
      >
        <div
          className={`${styles.sidebarWrapper} ${isMobile ? styles.sidebarWrapperMobile : ''} ${
            sidebarOpen ? styles.sidebarVisible : ''
          }`}
          style={!isMobile ? { width: sidebarWidth } : undefined}
        >
          <Sidebar
            fileTree={tree}
            onSelectFile={handleSelectFile}
            selectedPath={selectedFile}
            emptyLabel={rootPath ? 'Esta carpeta está vacía' : 'Abrí una carpeta para explorar'}
            className={isMobile ? styles.floatingSidebar : ''}
          />
        </div>
        {!isMobile && (
          <div
            className={`${styles.resizer} ${isResizingSidebar ? styles.resizing : ''}`}
            onMouseDown={handleStartResize}
            role="separator"
            aria-label="Redimensionar panel lateral"
            aria-valuemin={200}
            aria-valuemax={Math.max(200, viewportWidth - 320)}
            aria-valuenow={sidebarWidth}
            aria-orientation="vertical"
          />
        )}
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
      {isMobile && sidebarOpen && <button className={styles.backdrop} type="button" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}

export default AppShell;
