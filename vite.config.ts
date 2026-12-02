import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './test/setup.ts',
    pool: 'vmThreads',
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
