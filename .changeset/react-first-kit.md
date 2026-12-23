---
'@future-standard-ui/button': minor
'@future-standard-ui/theme': minor
'@future-standard-ui/ui-kit': minor
---

**Button.** The V3 kit's `Button`, `ButtonWithIcon` and `ButtonWithLoading` as one `Button`:
`design` (was `variant`): `primary`, `secondary`, `warning`, `outline`, `text-only`; `size`:
`xsmall`, `small`, `normal`, `large`; an `icon` at `iconPosition` `start` or `end`; `loading`,
whose spinner slides into the icon's area; `shadow`; `fullWidth`. The icon's area and the label
while loading are as the Figma library has them. A focus ring that takes no space, and a warning
in development for an icon-only button with no accessible name.

**Theme.** Tokens for the button, one per size and per design (`--button-small-height`,
`--button-secondary-background-color`), which the button reads into its own values (`--_height`,
`--_background-color`); the theme sets nothing on the button itself, so a product's
`@layer overrides` always wins. The theme declares the layer order, `@layer component,
overrides;`. `applyTheme` and `getThemeController` beside `useThemeToggle`.

**UI kit.** Re-exports the button and the theme.
