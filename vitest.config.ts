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
          browser: {
            enabled: true,
            provider: playwright({}),
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
