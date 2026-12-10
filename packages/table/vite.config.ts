import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  test: { setupFiles: ['./vitest.setup.ts'] },
});
