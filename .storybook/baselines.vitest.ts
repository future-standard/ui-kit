/**
 * Loaded only by the test run (see `vitest.config.ts`).
 *
 * Each story's markup is recorded in a text file beside the package's stories
 * (`packages/<name>/baselines/<story>.txt`). Only the test runner can read and write files, so it
 * offers that to the shared story check through this one function. A story whose markup differs
 * from its file fails; `pnpm test:stories -u` records the files again on purpose.
 */
import { expect } from 'vitest';

(globalThis as { __kitBaseline?: (file: string, text: string) => Promise<void> }).__kitBaseline = (
  file,
  text
) => expect(text).toMatchFileSnapshot(file);
