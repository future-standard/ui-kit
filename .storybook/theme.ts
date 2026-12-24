/**
 * Which theme Storybook shows: the choice in its toolbar.
 *
 * A story is told the choice when it is drawn. Two things are not, and get it from here:
 *
 * - a docs page, which is not a story;
 * - a story shown in a window of its own on a docs page (`docs.story.inline: false`). That
 *   window is a second Storybook, which the toolbar does not reach, so it takes the theme of
 *   the page it is on.
 */
import { applyTheme } from '@future-standard-ui/theme';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';

type Heard = { globals: Record<string, unknown> };

// Before anything is heard, the page's address says it (`globals=theme:dark`).
let chosenDark = /(^|;)theme:dark(;|$)/.test(
  new URLSearchParams(window.location.search).get('globals') ?? ''
);
const remember = ({ globals }: Heard) => {
  chosenDark = globals.theme === 'dark';
};
addons.getChannel().on(SET_GLOBALS, remember);
addons.getChannel().on(GLOBALS_UPDATED, remember);

/** The toolbar's choice as last heard, for a docs page opened at any time. */
export const isDarkChosen = (): boolean => chosenDark;

/** The docs page this window is shown on, when it is a story's own window on one. */
const hostPage = ((): HTMLElement | undefined => {
  try {
    const outer = window.parent;
    if (outer === window || !outer.document.getElementById('storybook-docs')) return undefined;
    return outer.document.documentElement;
  } catch {
    // The window outside is not ours to read, so it is not one of these docs pages.
    return undefined;
  }
})();

const hostIsDark = () => hostPage?.dataset.theme === 'dark';

if (hostPage) {
  new MutationObserver(() => applyTheme(hostIsDark())).observe(hostPage, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

/**
 * The theme Storybook starts with. A story's own window on a docs page starts with that page's
 * theme: a window like that announces its theme to the page around it, and the page would
 * otherwise take the announcement for the toolbar's choice.
 */
export const startingTheme = (): 'light' | 'dark' => (hostIsDark() ? 'dark' : 'light');

/** Put the theme on the page for a story: the toolbar's choice, or that of the page it is on. */
export const applyStoryTheme = (globals: Record<string, unknown>): void =>
  applyTheme(hostPage ? hostIsDark() : globals.theme === 'dark');
