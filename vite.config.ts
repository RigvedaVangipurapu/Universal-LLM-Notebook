import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { htmlOrganizer } from './vite-plugin-html-organizer';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        { src: 'manifest.json', dest: '.' },
        { src: 'src/background.js', dest: '.' },
        { src: 'src/content.js', dest: '.' },
        { src: 'icons', dest: '.' }
      ]
    }),
    htmlOrganizer()
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, 'index.html'),
        dashboard: path.resolve(__dirname, 'dashboard.html')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'popup') return 'popup/popup.js';
          if (chunkInfo.name === 'dashboard') return 'dashboard/dashboard.js';
          return 'assets/[name]-[hash].js';
        }
      }
    }
  },
  publicDir: false
});

