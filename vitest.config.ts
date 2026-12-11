import { resolve } from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * Runs every story as a test, in a real browser: `pnpm test:stories`.
 *
 * This is only the stories. Each package still runs its own tests from its own config
 * (`pnpm test`).
 */
export default defineConfig({
  test: {
    projects: [
      {
        plugins: [
          storybookTest({
            configDir: resolve(import.meta.dirname, '.storybook'),
            // Storybook shows one renderer at a time; the tests look at both, so `play`
            // functions press the React component and the framework-free one.
            initialGlobals: { renderer: 'both' },
          }),
        ],
        test: {
          name: 'storybook',
          setupFiles: [resolve(import.meta.dirname, '.storybook/baselines.vitest.ts')],
          browser: {
            enabled: true,
            // Each story's recorded output is a file beside its package
            // (`packages/<name>/baselines/`), written from the browser the story runs in.
            // Storybook's test plugin turns file writing off unless it is asked for here. It is
            // on for a run on your own machine and off in CI, where a recording that is missing
            // or different fails the story. Running commands from the browser stays off.
            api: { allowWrite: !process.env.CI },
            provider: playwright({}),
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
