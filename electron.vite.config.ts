import { join } from 'path';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      lib: {
        entry: join(__dirname, 'src', 'main', 'main.ts'),
        fileName: 'index',
        formats: ['cjs'],
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      lib: {
        entry: join(__dirname, 'src', 'main', 'preload.ts'),
        fileName: 'preload',
        formats: ['cjs'],
      },
    },
  },
  renderer: {
    plugins: [react()],
  },
});
