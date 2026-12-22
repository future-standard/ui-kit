import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  // `index` is the React table. `core` is its logic alone: no React and no stylesheet, so it
  // loads anywhere (a script, a server validating a schema).
  // The rules are built to `dist/core/index.js`, beside their declarations (`dist/core/index.d.ts`).
  // Built to `dist/core.js` instead, a project that allows JavaScript in its TypeScript
  // (`allowJs`) finds that file for `./core` and loses every type in it.
  entry: { index: 'src/index.ts', 'core/index': 'src/core/index.ts' },
  test: { setupFiles: ['./vitest.setup.ts'] },
});
