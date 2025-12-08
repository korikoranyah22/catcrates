export type SupportedFileType = 'markdown' | 'yaml' | 'json' | 'python' | 'text';
export type ImageFileType = 'png' | 'jpg' | 'jpeg' | 'gif' | 'webp';

const extensionMap: Record<SupportedFileType, string[]> = {
  markdown: ['.md', '.markdown'],
  yaml: ['.yml', '.yaml'],
  json: ['.json'],
  python: ['.py'],
  text: ['.txt'],
};

export function getFileTypeFromPath(filePath: string): SupportedFileType | null {
  const lowerPath = filePath.toLowerCase();
  const match = (Object.keys(extensionMap) as SupportedFileType[]).find((type) =>
    extensionMap[type].some((ext) => lowerPath.endsWith(ext))
  );
  return match ?? null;
}

export function isSupportedFile(filePath: string) {
  return getFileTypeFromPath(filePath) !== null;
}

const imageExtensions: ImageFileType[] = ['png', 'jpg', 'jpeg', 'gif', 'webp'];

export function isImageFile(filePath: string) {
  const lowerPath = filePath.toLowerCase();
  return imageExtensions.some((ext) => lowerPath.endsWith(`.${ext}`));
}
