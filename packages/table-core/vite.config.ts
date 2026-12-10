import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  react: false,
  entry: {
    index: 'src/index.ts',
    // Descriptions can be written as JSX; these are what that JSX compiles to.
    'jsx-runtime': 'src/jsx-runtime.ts',
    'jsx-dev-runtime': 'src/jsx-dev-runtime.ts',
  },
});
