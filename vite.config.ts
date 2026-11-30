import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    isolate: false,
    setupFiles: './test/setup.ts',
    testTimeout: 15000,
    coverage: {
      provider: 'v8',
      clean: true,
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/types.ts'],
    },
  },
});