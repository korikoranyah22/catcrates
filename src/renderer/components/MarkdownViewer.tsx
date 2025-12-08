import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark-dimmed.css';
import type { SupportedFileType } from '../utils/fileTypes.js';
import styles from './MarkdownViewer.module.css';

interface MarkdownViewerProps {
  state: 'empty' | 'idle' | 'content' | 'error' | 'info' | 'gallery' | 'image';
  title: string;
  message: string;
  content: string;
  fileType: SupportedFileType | null;
  galleryImages?: { name: string; path: string }[];
  activeImageIndex?: number | null;
  onSelectImage?: (index: number) => void;
  onNavigateImage?: (direction: 1 | -1) => void;
  onExitImageViewer?: () => void;
}

function MarkdownViewer({
  state,
  title,
  message,
  content,
  fileType,
  galleryImages = [],
  activeImageIndex = null,
  onSelectImage,
  onNavigateImage,
  onExitImageViewer,
}: MarkdownViewerProps) {
  const toFileUrl = (filePath: string) => {
    if (filePath.startsWith('file://')) return filePath;

    const normalizedPath = filePath.replace(/\\/g, '/');
    const hasLeadingSlash = normalizedPath.startsWith('/') || normalizedPath.startsWith('//');
    const absolutePath = hasLeadingSlash ? normalizedPath : `/${normalizedPath}`;
    return new URL(`file://${absolutePath}`).href;
  };

  if (state === 'gallery') {
    return (
      <div className={styles.galleryContainer}>
        <div className={styles.galleryHeader}>
          <h1>{title}</h1>
          <p>{message}</p>
        </div>
        {galleryImages.length > 0 ? (
          <div className={styles.galleryGrid}>
            {galleryImages.map((image, index) => (
              <button
                key={image.path}
                type="button"
                className={styles.thumbnailCard}
                onClick={() => onSelectImage?.(index)}
              >
                <div className={styles.thumbnailFrame}>
                  <img src={toFileUrl(image.path)} alt={image.name} />
                </div>
                <span className={styles.imageName}>{image.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.emptyGalleryNote}>{message}</div>
        )}
      </div>
    );
  }

  if (state === 'image' && activeImageIndex !== null && galleryImages[activeImageIndex]) {
    const currentImage = galleryImages[activeImageIndex];
    return (
      <div className={styles.imageViewerWrapper}>
        <div className={styles.imageViewer}>
          <img className={styles.fullImage} src={toFileUrl(currentImage.path)} alt={currentImage.name} />
          <button
            type="button"
            className={`${styles.imageControl} ${styles.closeButton}`}
            onClick={onExitImageViewer}
            aria-label="Cerrar visor de imágenes"
          >
            ✕
          </button>
          <button
            type="button"
            className={`${styles.imageControl} ${styles.navButton} ${styles.navPrev}`}
            onClick={() => onNavigateImage?.(-1)}
            aria-label="Imagen anterior"
          >
            ←
          </button>
          <button
            type="button"
            className={`${styles.imageControl} ${styles.navButton} ${styles.navNext}`}
            onClick={() => onNavigateImage?.(1)}
            aria-label="Imagen siguiente"
          >
            →
          </button>
        </div>
        <p className={styles.imageCaption}>{currentImage.name}</p>
      </div>
    );
  }

  if (state !== 'content') {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>{state === 'error' ? '⚠️' : '🌙'}</div>
        <h1>{title}</h1>
        <p>{message}</p>
      </div>
    );
  }

  const language = (() => {
    switch (fileType) {
      case 'yaml':
        return 'yaml';
      case 'json':
        return 'json';
      case 'python':
        return 'python';
      default:
        return 'text';
    }
  })();
  const badgeLabel = fileType === 'markdown' ? 'Markdown' : fileType?.toUpperCase() ?? 'FILE';
  const renderedContent =
    fileType === 'markdown' ? content : `\n\n\
\`\`\`${language}\n${content}\n\`\`\``;

  return (
    <article className={styles.markdownContainer}>
      <div className={styles.fileBadge}>{badgeLabel}</div>
      <ReactMarkdown
        className={styles.markdown}
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, [rehypeHighlight, { detect: true }]]}
      >
        {renderedContent}
      </ReactMarkdown>
    </article>
  );
}

export default MarkdownViewer;
