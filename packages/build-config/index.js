import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { libInjectCss } from 'vite-plugin-lib-inject-css';

/**
 * Shared Vite library config for every published package.
 *
 * @param {{
 *   entry?: string | Record<string, string>;
 *   dirname: string;
 *   additionalExternal?: Array<string | RegExp>;
 *   test?: Record<string, unknown>;
 * }} options
 *   - `entry`: one entry file, or `{ name: file }` for several (each becomes `dist/<name>.js`).
 *   - `test`: extra Vitest options merged over the defaults (e.g. `setupFiles`).
 *
 * The built JavaScript imports its stylesheet, so a bundler loads the CSS with the component.
 */
export const createLibraryConfig = ({
  entry = 'src/index.ts',
  dirname,
  additionalExternal = [],
  test = {},
}) =>
  defineConfig({
    plugins: [react(), libInjectCss()],
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
      },
    },
    build: {
      lib: {
        entry:
          typeof entry === 'string'
            ? resolve(dirname, entry)
            : Object.fromEntries(
                Object.entries(entry).map(([name, file]) => [name, resolve(dirname, file)])
              ),
        formats: ['es', 'cjs'],
        fileName: (format, name) => `${name}.${format === 'es' ? 'js' : 'cjs'}`,
        cssFileName: 'index',
      },

      rolldownOptions: {
        // React and the other kit packages are dependencies, never bundled in.
        external: [
          'react',
          'react-dom',
          'react/jsx-runtime',
          /^@future-standard-ui\//,
          ...additionalExternal,
        ],
      },
    },
    // Vitest reads this block when a package runs `vitest run` against its vite.config.
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      passWithNoTests: true,
      ...test,
    },
  });
