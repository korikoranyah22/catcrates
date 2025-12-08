import { useCallback, useEffect, useMemo, useState, type MouseEvent as ReactMouseEvent } from 'react';
import Sidebar from './Sidebar.js';
import TopBar from './TopBar.js';
import MarkdownViewer from './MarkdownViewer.js';
import type { FileNode } from '../../shared/types/fileTree.js';
import { applyTheme, themeOptions, ThemeId } from '../styles/themes.js';
import { getFileTypeFromPath, isImageFile, isSupportedFile, type SupportedFileType } from '../utils/fileTypes.js';
import styles from './AppShell.module.css';

type ViewerState = 'empty' | 'idle' | 'content' | 'error' | 'info' | 'gallery' | 'image';

type GalleryImage = { name: string; path: string };

function AppShell() {
  const [rootPath, setRootPath] = useState<string | null>(null);
  const [tree, setTree] = useState<FileNode[]>([]);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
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
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const isMobileViewport = viewportWidth < 880;
  const isMobile = isMobileViewport || forceMobileView;
  const isVisualMode = viewerState === 'gallery' || viewerState === 'image';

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

  const appendLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const entry = `[${timestamp}] ${message}`;
    setLogs((previous) => [entry, ...previous].slice(0, 80));
  }, []);

  const handleClearLogs = useCallback(() => setLogs([]), []);

  const findNodeByPath = useCallback((nodes: FileNode[], targetPath: string): FileNode | null => {
    for (const node of nodes) {
      if (node.path === targetPath) return node;
      if (node.children) {
        const found = findNodeByPath(node.children, targetPath);
        if (found) return found;
      }
    }
    return null;
  }, []);

  const collectImagesForPath = useCallback(
    (targetPath: string) => {
      const node = findNodeByPath(tree, targetPath);
      if (!node || !node.children) return [] as GalleryImage[];
      return node.children
        .filter((child) => child.type === 'file' && isImageFile(child.path))
        .map((child) => ({ name: child.name, path: child.path }));
    },
    [findNodeByPath, tree]
  );

  const handleOpenFolder = useCallback(async () => {
    const folder = await window.catcrates.openFolder();
    if (!folder) return;
    setRootPath(folder);
    const treeNodes = await window.catcrates.readDirTree(folder);
    setTree(treeNodes);
    appendLog(`Carpeta raíz seleccionada: ${folder}`);
    setSelectedPath(null);
    setFileContent('');
    setGalleryImages([]);
    setActiveImageIndex(null);
    setFileType(null);
    setViewerState('info');
    setMessage('Elegí un archivo .md, .txt, .yaml, .json o .py para leerlo en modo Canvas.');
  }, [appendLog]);

  const handleSelectNode = useCallback(
    async (selectedPath: string, type: FileNode['type']) => {
      setSelectedPath(selectedPath);
      setActiveImageIndex(null);

      if (type === 'directory') {
        setFileContent('');
        setFileType(null);
        const images = collectImagesForPath(selectedPath);
        setGalleryImages(images);
        setViewerState('gallery');
        setMessage(
          images.length > 0
            ? 'Elegí una imagen para verla en tamaño completo.'
            : 'Esta carpeta no tiene imágenes para mostrar.'
        );
        appendLog(
          images.length > 0
            ? `Se seleccionó la carpeta "${selectedPath}" con ${images.length} imagen(es).`
            : `Se seleccionó la carpeta "${selectedPath}" pero no se detectaron imágenes.`
        );
        if (isMobile) setSidebarOpen(false);
        return;
      }

      setGalleryImages([]);
      if (!isSupportedFile(selectedPath)) {
        setFileContent('');
        setFileType(null);
        setViewerState('error');
        setMessage('Esta versión soporta .md, .txt, .yaml, .json y .py. Elegí uno de esos formatos.');
        if (isMobile) setSidebarOpen(false);
        return;
      }

      const detectedType = getFileTypeFromPath(selectedPath);
      if (!detectedType) return;
      try {
        const content = await window.catcrates.readFile(selectedPath);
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
    [appendLog, collectImagesForPath, isMobile]
  );

  const handleSelectImage = useCallback(
    (index: number) => {
      setActiveImageIndex(index);
      setViewerState('image');
      const image = galleryImages[index];
      if (image) {
        appendLog(`Se abrió la imagen "${image.name}" para ver en tamaño completo. Ruta: ${image.path}`);
      }
    },
    [appendLog, galleryImages]
  );

  const handleExitImageViewer = useCallback(() => {
    if (activeImageIndex !== null && galleryImages[activeImageIndex]) {
      const currentImage = galleryImages[activeImageIndex];
      appendLog(`Se cerró el visor de la imagen "${currentImage.name}" (${currentImage.path}).`);
    }
    setActiveImageIndex(null);
    setViewerState(galleryImages.length > 0 ? 'gallery' : 'info');
  }, [activeImageIndex, appendLog, galleryImages]);

  const handleNavigateImage = useCallback(
    (direction: 1 | -1) => {
      setActiveImageIndex((prev) => {
        if (prev === null) return prev;
        const total = galleryImages.length;
        if (total === 0) return prev;
        const nextIndex = (prev + direction + total) % total;
        const nextImage = galleryImages[nextIndex];
        if (nextImage) {
          appendLog(
            `${direction === 1 ? 'Siguiente' : 'Anterior'} imagen seleccionada: "${nextImage.name}" (${nextImage.path}).`
          );
        }
        return nextIndex;
      });
    },
    [appendLog, galleryImages]
  );

  useEffect(() => {
    if (viewerState !== 'image') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        handleNavigateImage(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewerState, handleNavigateImage]);

  const heading = useMemo(() => {
    if (viewerState === 'empty') return 'CatCrates';
    if (viewerState === 'image' && activeImageIndex !== null) {
      return galleryImages[activeImageIndex]?.name ?? 'Imagen';
    }
    if (viewerState === 'gallery') {
      return selectedPath ? selectedPath.split(/[\\/]/).pop() ?? 'Carpeta' : 'Carpeta';
    }
    if (viewerState === 'content') return selectedPath ? selectedPath.split(/[\\/]/).pop() ?? 'Archivo' : 'Archivo';
    return 'Hola, viajera estelar';
  }, [viewerState, selectedPath, activeImageIndex, galleryImages]);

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
            onSelectNode={handleSelectNode}
            selectedPath={selectedPath}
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
        <main className={`${styles.viewerArea} ${isVisualMode ? styles.viewerAreaVisual : ''}`}>
          <div className={`${styles.viewerInner} ${isVisualMode ? styles.viewerInnerWide : ''}`}>
            <MarkdownViewer
              state={viewerState}
              title={heading}
              message={message}
              content={fileContent}
              fileType={fileType}
              galleryImages={galleryImages}
              activeImageIndex={activeImageIndex}
              onSelectImage={handleSelectImage}
              onNavigateImage={handleNavigateImage}
              onExitImageViewer={handleExitImageViewer}
              onLogMessage={appendLog}
            />
            <div className={styles.logPanel}>
              <div className={styles.logHeader}>
                <div>
                  <strong>Logs de imágenes</strong>
                  <p className={styles.logHint}>Rutas resueltas y errores de carga aparecen aquí.</p>
                </div>
                <button className={styles.logClearButton} type="button" onClick={handleClearLogs}>
                  Limpiar
                </button>
              </div>
              <div className={styles.logBody}>
                {logs.length === 0 ? (
                  <p className={styles.logEmpty}>Todavía no hay eventos registrados.</p>
                ) : (
                  <ul className={styles.logList}>
                    {logs.map((entry, index) => (
                      <li key={index} className={styles.logEntry}>
                        {entry}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
      {isMobile && sidebarOpen && <button className={styles.backdrop} type="button" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}

export default AppShell;
