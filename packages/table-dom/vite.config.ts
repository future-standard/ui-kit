import { createLibraryConfig } from '@future-standard-ui/build-config';

export default createLibraryConfig({
  dirname: import.meta.dirname,
  react: false,
  additionalExternal: ['@future-standard-ui/table-core'],
  test: { environment: 'jsdom' },
});
