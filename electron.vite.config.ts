import { join } from 'path';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: join(__dirname, 'src', 'main', 'main.ts'),
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: {
          preload: join(__dirname, 'src', 'main', 'preload.ts'),
        },
      },
    },
  },
  renderer: {
    plugins: [react()],
  },
});
