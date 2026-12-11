import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // Only the `react` entry imports React. Everything else here is framework-free and has no CSS.
  entry: {
    index: 'src/index.ts',
    // Descriptions can be written as JSX; these are what that JSX compiles to.
    'jsx-runtime': 'src/jsx-runtime.ts',
    'jsx-dev-runtime': 'src/jsx-dev-runtime.ts',
    dom: 'src/dom.ts',
    react: 'src/react.ts',
    testing: 'src/testing.ts',
  },
  injectCss: false,
  test: { setupFiles: ['./vitest.setup.ts'] },
});
