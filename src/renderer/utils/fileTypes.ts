export type SupportedFileType = 'markdown' | 'yaml' | 'text';

const extensionMap: Record<SupportedFileType, string[]> = {
  markdown: ['.md', '.markdown'],
  yaml: ['.yml', '.yaml'],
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
