// The design tokens. Aliased to the theme's source, which loads its stylesheets.
import '@future-standard-ui/theme';
import './preview.css';

import { applyTheme } from '@future-standard-ui/theme';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import { KitDocsPage } from './DocsPage';
import { checkRenderersMatch, drawWithBoth } from './renderers';
import { storySnippet } from './snippets';

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Every component gets the same docs page, built from its stories.
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      page: KitDocsPage,
      // The code beside every example is written from the story's settings, for the form of the
      // component being shown (React or no framework).
      source: { language: 'tsx', transform: (_code: string, context) => storySnippet(context) },
    },
    options: { storySort: { order: ['Components', 'Blocks'] } },
    // Accessibility violations are reported in Storybook's panel but do not fail the test yet:
    // the theme's button colours fail the contrast check today (see docs/plans/storybook.md).
    // Change to 'error' once the existing components pass.
    a11y: { test: 'todo' },
  },
  globalTypes: {
    renderer: {
      description: 'Which form of the component is shown',
      toolbar: {
        title: 'Shown with',
        icon: 'component',
        dynamicTitle: true,
        items: [
          { value: 'react', title: 'React' },
          { value: 'plain', title: 'No framework' },
          { value: 'both', title: 'Both, side by side' },
        ],
      },
    },
    theme: {
      description: 'Light or dark theme',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
  },
  initialGlobals: { renderer: 'react', theme: 'light' },
  decorators: [
    drawWithBoth,
    (Story, context) => {
      applyTheme(context.globals.theme === 'dark');
      return <Story />;
    },
  ],
  // Every story, in every stories file: React and the framework-free renderer must match.
  afterEach: checkRenderersMatch,
});
