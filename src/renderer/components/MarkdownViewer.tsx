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
  state: 'empty' | 'idle' | 'content' | 'error' | 'info';
  title: string;
  message: string;
  content: string;
  fileType: SupportedFileType | null;
}

function MarkdownViewer({ state, title, message, content, fileType }: MarkdownViewerProps) {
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
