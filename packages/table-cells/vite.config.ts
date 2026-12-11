import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // No React here: JSX in this package builds descriptions through the kit's own JSX runtime.
  react: false,
  jsxImportSource: '@future-standard-ui/view',
  // Framework-free: the JavaScript does not import its stylesheet (see table-core's config).
  // The stylesheet is `@future-standard-ui/table-cells/styles.css`.
  injectCss: false,
  test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'] },
});
