import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  // Tests run against the source, so no build is needed first.
  resolve: {
    alias: { 'gh-profile': path('./src/index.ts'), '@': path('./apps/web') },
  },
  esbuild: { jsx: 'automatic' },
  test: {
    exclude: ['**/e2e/**', '**/node_modules/**', '**/.next/**', '**/dist/**'],
  },
});
