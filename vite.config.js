import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import istanbul from 'vite-plugin-istanbul';
import { libraryMock } from './mock/backend.js';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    libraryMock(),
    mode === 'coverage' && istanbul({
      include: 'src/**/*',
      exclude: ['src/main.jsx', 'tests/**', 'node_modules'],
      extension: ['.js', '.jsx'],
      requireEnv: false,
    }),
  ].filter(Boolean),
  build: { sourcemap: true },
}));
