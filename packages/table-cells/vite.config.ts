import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // No React here: JSX in this package builds descriptions through the core's JSX runtime.
  react: false,
  jsxImportSource: '@future-standard-ui/table-core',
  additionalExternal: [/^@future-standard-ui\/table-core/],
  test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'] },
});
