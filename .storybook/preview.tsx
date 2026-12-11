// The design tokens. Aliased to the theme's source, which loads its stylesheets.
import '@future-standard-ui/theme';
import './preview.css';

import { applyTheme } from '@future-standard-ui/theme';
import addonA11y from '@storybook/addon-a11y';
import { definePreview } from '@storybook/react-vite';
import { bothRenderers, checkRenderersMatch } from './both-renderers';

export default definePreview({
  addons: [addonA11y()],
  parameters: {
    layout: 'centered',
    // Accessibility violations are reported in Storybook's panel but do not fail the test yet:
    // the primary button's colours fail the contrast check today (see docs/plans/storybook.md).
    // Change to 'error' once the existing components pass.
    a11y: { test: 'todo' },
  },
  globalTypes: {
    renderer: {
      description: 'Which renderer draws the story',
      toolbar: {
        title: 'Renderer',
        icon: 'sidebyside',
        dynamicTitle: true,
        items: [
          { value: 'both', title: 'React and no framework' },
          { value: 'react', title: 'React only' },
          { value: 'plain', title: 'No framework only' },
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
  initialGlobals: { renderer: 'both', theme: 'light' },
  decorators: [
    bothRenderers,
    (Story, context) => {
      applyTheme(context.globals.theme === 'dark');
      return <Story />;
    },
  ],
  // Every story, in every stories file: React and the framework-free renderer must match.
  afterEach: checkRenderersMatch,
});
