import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  react: false,
  // Framework-free: the JavaScript loads anywhere (a browser with no bundler, Node), so it does
  // not import its stylesheet. The stylesheet is `@future-standard-ui/table-core/styles.css`.
  injectCss: false,
});
