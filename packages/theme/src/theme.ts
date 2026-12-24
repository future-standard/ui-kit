/**
 * Light / dark theme switching, with no framework.
 *
 * The theme is a property of the page, so there is one controller per page. The choice is written
 * to `<html data-theme>` (and, for older stylesheets, to classes on `<body>`), remembered in
 * `localStorage`, and follows the system setting until the user has chosen.
 *
 * ```ts
 * const theme = getThemeController();
 * button.addEventListener('click', theme.toggle);
 * ```
 */

const STORAGE_KEY = 'isDarkThemeEnabled';
const MATCH_DARK = '(prefers-color-scheme: dark)';

/** Put a theme on the page without remembering it. */
export const applyTheme = (isDark: boolean): void => {
  // Modern: data-theme attribute on <html>
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  // Legacy: classes on <body>
  document.body.classList.toggle('dark-theme', isDark);
  document.body.classList.toggle('light-theme', !isDark);
};

export type ThemeController = {
  /** Whether the dark theme is on. */
  isDark: () => boolean;
  /** Choose a theme. The choice is remembered, and from then on the system setting is ignored. */
  setDark: (isDark: boolean) => void;
  /** Switch to the other theme, remembering the choice. */
  toggle: () => void;
  /** Called after every change, whoever made it. Returns a function that stops the calls. */
  subscribe: (listener: (isDark: boolean) => void) => () => void;
};

const createThemeController = (): ThemeController => {
  const stored = localStorage.getItem(STORAGE_KEY);
  const system = window.matchMedia(MATCH_DARK);
  let isDark = stored !== null ? stored !== 'false' : system.matches;
  const listeners = new Set<(isDark: boolean) => void>();

  const change = (next: boolean) => {
    if (next === isDark) return;
    isDark = next;
    applyTheme(isDark);
    for (const listener of listeners) listener(isDark);
  };

  applyTheme(isDark);
  // Follow the system setting for as long as the user has not chosen.
  system.addEventListener('change', (event) => {
    if (localStorage.getItem(STORAGE_KEY) === null) change(event.matches);
  });

  const setDark = (next: boolean) => {
    localStorage.setItem(STORAGE_KEY, String(next));
    change(next);
  };

  return {
    isDark: () => isDark,
    setDark,
    toggle: () => setDark(!isDark),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

let controller: ThemeController | undefined;

/** The page's theme controller. Created, and the theme applied, the first time it is asked for. */
export const getThemeController = (): ThemeController => {
  controller ??= createThemeController();
  return controller;
};
