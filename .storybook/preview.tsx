// The design tokens. Aliased to the theme's source, which loads its stylesheets.
import '@future-standard-ui/theme';
// The fonts, which the theme leaves to a separate import.
import '../packages/theme/src/fonts.css';
import './preview.css';
// A stand-in for a product's stylesheet, for the one example that shows a product's override.
import './product.css';

import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import { KitDocsContainer } from './DocsContainer';
import { KitDocsPage } from './DocsPage';
import { drawStory } from './drawStory';
import { checkStory } from './recording';
import { storySnippet } from './snippets';
import { applyStoryTheme, startingTheme } from './theme';

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Every component gets the same docs page, built from its stories.
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      // Light or dark with the toolbar's theme, like the stories.
      container: KitDocsContainer,
      page: KitDocsPage,
      // The code beside every example is written from the story's settings.
      source: { language: 'tsx', transform: (_code: string, context) => storySnippet(context) },
    },
    // Accessibility violations are reported in Storybook's panel but do not fail the test yet:
    // the theme's button colours fail the contrast check today (see docs/plans/storybook.md).
    // Change to 'error' once the existing components pass.
    a11y: { test: 'todo' },
  },
  globalTypes: {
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
  initialGlobals: { theme: startingTheme() },
  decorators: [
    drawStory,
    (Story, context) => {
      applyStoryTheme(context.globals);
      return <Story />;
    },
  ],
  // Every story, in every stories file: what it drew must match its recorded output.
  afterEach: checkStory,
});
