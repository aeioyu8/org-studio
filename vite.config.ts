import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingleFile = process.env.SINGLEFILE === 'true';

export default defineConfig({
  base: isSingleFile ? './' : (process.env.VITE_BASE_PATH || './'),
  plugins: [
    react(),
    ...(isSingleFile ? [viteSingleFile()] : []),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
