// vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    // genai/ holds the pre-port tanstack-start source (reference only)
    exclude: ['**/node_modules/**', 'dist/**', '**/genai/**', '.claude/**', '.pnpm-store/**'],
  },
});
