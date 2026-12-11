import { resolve } from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';

const root = resolve(import.meta.dirname, '..');
const source = (path: string) => resolve(root, 'packages', path);

/**
 * One Storybook for the kit. Stories sit beside each component and are read from source, so
 * editing a component updates its stories with no build step.
 */
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  // Storybook reports usage to its makers unless told not to. Nothing leaves this machine.
  core: { disableTelemetry: true, enableCrashReports: false, disableWhatsNewNotifications: true },
  // Each component's stories, then the repository's markdown documents shown as pages.
  stories: ['../packages/*/src/**/*.stories.@(ts|tsx)', './guides/*.mdx'],
  // The sidebar's order: the two kinds of component, then the longer documents.
  storySorts: [
    {
      order: [
        'Components',
        'Blocks',
        'Guides',
        ['Table', 'Table schema', 'Table cells', 'Table DOM contract'],
      ],
    },
  ],
  tags: {
    // A story kept only to be run as a test (a behaviour, a scripted scenario). It is left out of
    // the sidebar and the docs page; the sidebar's filter shows these when you want to watch one.
    'test-only': { defaultFilterSelection: 'exclude', hideFromAutodocs: true },
  },
  addons: ['@storybook/addon-docs', '@storybook/addon-vitest', '@storybook/addon-a11y'],
  // The props table on each docs page is read from the component's TypeScript types and comments.
  typescript: { reactDocgen: 'react-docgen' },
  viteFinal: (config) => {
    config.css = { ...config.css, modules: { localsConvention: 'camelCaseOnly' } };
    config.resolve ??= {};
    // Kit packages resolve to their source, not their built files. The order matters: the first
    // match wins, so the more specific names come first.
    config.resolve.alias = [
      {
        find: /^@future-standard-ui\/view\/(jsx-runtime|jsx-dev-runtime|dom|react|testing)$/,
        replacement: source('view/src/$1.ts'),
      },
      { find: /^@future-standard-ui\/view$/, replacement: source('view/src/index.ts') },
      { find: /^@future-standard-ui\/theme$/, replacement: source('theme/src/index.ts') },
      // A component's stylesheet is already loaded through its CSS module when read from source.
      {
        find: /^@future-standard-ui\/[a-z-]+\/styles\.css$/,
        replacement: resolve(import.meta.dirname, 'empty.css'),
      },
      { find: /^@future-standard-ui\/([a-z-]+)\/core$/, replacement: source('$1/src/core.ts') },
      { find: /^@future-standard-ui\/([a-z-]+)$/, replacement: source('$1/src/index.ts') },
    ];
    return config;
  },
};

export default config;
