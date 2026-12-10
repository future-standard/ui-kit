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
 *   react?: boolean;
 *   injectCss?: boolean;
 *   jsxImportSource?: string;
 *   test?: Record<string, unknown>;
 * }} options
 *   - `entry`: one entry file, or `{ name: file }` for several (each becomes `dist/<name>.js`).
 *   - `injectCss` (default `true`): make the built JavaScript import its stylesheet, so a bundler
 *     loads the CSS with the component. Set to `false` for framework-free packages, whose
 *     JavaScript must be importable with no bundler; their stylesheet is a file of its own.
 *   - `jsxImportSource`: where JSX compiles to. Framework-free packages write descriptions as
 *     JSX and set this to `@future-standard-ui/table-core`; keep the package's `tsconfig.json`
 *     in step so the type checker agrees.
 *   - `react` (default `true`): include the React plugin and externalise React. Set to
 *     `false` for framework-free packages such as `table-core`.
 *   - `test`: extra Vitest options merged over the defaults (e.g. `setupFiles`).
 */
export const createLibraryConfig = ({
  entry = 'src/index.ts',
  dirname,
  additionalExternal = [],
  react: withReact = true,
  injectCss = true,
  jsxImportSource,
  test = {},
}) => {
  const reactExternal = withReact ? ['react', 'react-dom', 'react/jsx-runtime'] : [];

  return defineConfig({
    plugins: [withReact && react(), injectCss && libInjectCss()].filter(Boolean),
    ...(jsxImportSource
      ? { oxc: { jsx: { runtime: 'automatic', importSource: jsxImportSource } } }
      : {}),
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
        // Other kit packages are dependencies, never bundled in: that covers their entry,
        // their stylesheet (`…/styles.css`) and the core's JSX runtime.
        external: [...reactExternal, /^@future-standard-ui\//, ...additionalExternal],
      },
    },
    // Vitest reads this block when a package runs `vitest run` against its vite.config.
    test: {
      environment: withReact ? 'jsdom' : 'node',
      include: ['src/**/*.test.{ts,tsx}'],
      passWithNoTests: true,
      ...test,
    },
  });
};
