import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // No React here: each file that writes JSX opts in to the kit's own JSX on its first line.
  react: false,
  // Framework-free: the JavaScript does not import its stylesheet (see table-core's config).
  // The stylesheet is `@future-standard-ui/table-cells/styles.css`.
  injectCss: false,
  test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'] },
});
