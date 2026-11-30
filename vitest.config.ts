import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Workspace level run: unit tests live inside the workspace packages.
    include: ['packages/**/*.{test,spec}.{ts,tsx}', 'evaluation/**/*.{test,spec}.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', 'fixtures/**'],
    environment: 'node',
    reporters: ['default'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['packages/*/src/**/*.ts'],
      // The process entry point and the barrel only wire modules together.
      exclude: [
        '**/*.test.ts',
        '**/*.spec.ts',
        '**/dist/**',
        '**/src/cli/main.ts',
        '**/src/index.ts',
      ],
      // Minimum coverage of the analyzer package (CLAUDE.md, section 3).
      thresholds: {
        'packages/analyzer/src/**/*.ts': { lines: 80, branches: 80 },
      },
    },
  },
});
