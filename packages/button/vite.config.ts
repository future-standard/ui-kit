import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // `index` is the React component; `core` is the same component with no framework.
  entry: { index: 'src/index.ts', core: 'src/core.ts' },
  // The framework-free entry must load anywhere, so the JavaScript does not import the
  // stylesheet. The React entry imports `<package>/styles.css` itself.
  injectCss: false,
  test: { setupFiles: ['./vitest.setup.ts'] },
});
