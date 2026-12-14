import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // `index` is the React table. `core` is its logic alone: no React and no stylesheet, so it
  // loads anywhere (a script, a server validating a schema).
  entry: { index: 'src/index.ts', core: 'src/core/index.ts' },
  test: { setupFiles: ['./vitest.setup.ts'] },
});
