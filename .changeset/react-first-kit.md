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

**Theme.** Size tokens and colour aliases for the button (`--button-*` per size and design,
with the V3 kit's names). `applyTheme` and `getThemeController` beside `useThemeToggle`.

**UI kit.** Re-exports the button and the theme.
