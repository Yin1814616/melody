import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import path from 'path';

export default defineConfig({
  base: './',  // Relative paths for Electron file:// loading
  build: {
    sourcemap: 'hidden',
    target: 'esnext',  // Support top-level await for WASM modules
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  plugins: [
    react(),
    tsconfigPaths()
  ],
  optimizeDeps: {
    exclude: ['essentia.js'],  // Don't pre-bundle WASM modules
  },
})
