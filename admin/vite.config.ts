import { defineConfig } from 'vitest/config';

export default defineConfig({
  oxc: {
    jsx: {
      runtime: 'classic',
      pragma: 'wp.element.createElement',
      pragmaFrag: 'wp.element.Fragment',
    },
  },
  build: {
    outDir: '../build/admin',
    emptyOutDir: true,
    lib: {
      entry: 'src/main.tsx',
      formats: ['iife'],
      name: 'VifeeAdmin',
      fileName: () => 'vifee-admin.js',
    },
    rollupOptions: {
      // vifee-admin.js is enqueued with 'wp-i18n' as a script dependency
      // (see AdminPage::enqueue()), so the real translation runtime is
      // already on the page as window.wp.i18n. Treating @wordpress/i18n as
      // external avoids bundling a second copy of it into this IIFE.
      external: ['@wordpress/i18n'],
      output: {
        assetFileNames: (assetInfo) => assetInfo.name?.endsWith('.css') ? 'vifee-admin.css' : '[name][extname]',
        globals: {
          '@wordpress/i18n': 'wp.i18n',
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['tests/setup.ts'],
    // e2e/ holds Playwright specs (own runner, own `test`/`expect`), not Vitest ones.
    exclude: ['e2e/**', 'node_modules/**'],
  },
});
