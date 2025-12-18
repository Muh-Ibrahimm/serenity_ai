import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { viteStaticCopy } from 'vite-plugin-static-copy';

// https://vitejs.dev/config/
export default defineConfig({
  base: './',  // Use relative paths for Chrome extension
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        { src: 'public/manifest.json', dest: '' },
        { src: 'public/background.js', dest: '' },
        { src: 'public/contentScript.js', dest: '' },
        { src: 'public/icons', dest: '' },
        { src: 'public/onboarding.html', dest: '' },
        { src: 'public/onboarding.js', dest: '' }
      ],
    }),
  ],

  // ✅ Add this section
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },

  build: {
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
    outDir: 'dist',
    emptyOutDir: true,
  },

  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
