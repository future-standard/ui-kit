import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // The root entry is framework-free (tokens and a plain theme switch); `react` holds the hook.
  entry: { index: 'src/index.ts', react: 'src/react.ts' },
  injectCss: false,
});
