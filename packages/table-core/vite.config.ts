import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  react: false,
  // Framework-free: the JavaScript loads anywhere (a browser with no bundler, Node), so it does
  // not import its stylesheet. The stylesheet is `@future-standard-ui/table-core/styles.css`.
  injectCss: false,
  entry: {
    index: 'src/index.ts',
    // Descriptions can be written as JSX; these are what that JSX compiles to.
    'jsx-runtime': 'src/jsx-runtime.ts',
    'jsx-dev-runtime': 'src/jsx-dev-runtime.ts',
  },
});
