import { createLibraryConfig } from '@future-standard-ui/build-config';

// Private package: nothing is built or published. The shared config is reused for its Vitest
// defaults (jsdom, React plugin).
export default createLibraryConfig({
  dirname: import.meta.dirname,
  test: { setupFiles: ['./vitest.setup.ts'] },
});
