# @future-standard-ui UI Kit

A React 19 component library built as independently versioned, individually installable packages.

## Packages

| Package | Description |
|---|---|
| `@future-standard-ui/button` | Button: a label, an icon or both, in any design and size, with a loading state |
| `@future-standard-ui/theme` | Design tokens as CSS custom properties, light and dark, and `useThemeToggle` |
| `@future-standard-ui/ui-kit` | Everything above in one install |

## Installation

Install individual packages:

```bash
npm install @future-standard-ui/button
```

Or install everything at once:

```bash
npm install @future-standard-ui/ui-kit
```

## Usage

```tsx
import { Button } from '@future-standard-ui/button';

const App = () => <Button design='primary'>Click me</Button>;
```

With the kitchen-sink package:

```tsx
import { Button } from '@future-standard-ui/ui-kit';
```

CSS is automatically injected when you import a component — no separate style import needed.

The fonts are a separate import, so a product chooses whether the kit brings them:

```tsx
import '@future-standard-ui/theme/fonts.css';
```

The UI font is Noto Sans, and Noto Sans JP where the page is Japanese (`<html lang="ja">`, or
`lang="ja"` on any part of it); numbers and data are in Lato. The browser downloads only the
character ranges the page uses. A product that keeps the V3 kit's fonts leaves the import out.

### Styling: layers and overrides

The kit's component styles are in a cascade layer named `component`. A product declares the order
of the layers once, **first** in its global stylesheet, before any of the kit's CSS loads:

```css
@layer component, overrides;
```

Its own changes then go in `@layer overrides`, which wins over the kit whatever the selectors, with
no `!important` and no extra weight:

```css
@layer overrides {
  /* One button: the button's own values, through its data-ui name and your class. */
  [data-ui="button"].confirm {
    --_height: 40px;
    --_background-color: var(--green-9);
  }
}
```

- **Every part has a `data-ui` name** (`button`, `button-label`, `table-row`, …) that does not
  change between versions. Target those and your own classes, never the kit's hashed classes.
- **To change every instance, set the theme's tokens** (`--button-secondary-background-color`,
  `--button-small-height`). **To change one, set its own values** (`--_<thing>`) on it, as above.
- **Declare the order first.** A layer's place is set where it is first named, so if a product's
  `@layer overrides` loaded before the kit's CSS, `overrides` would come first and lose. The theme
  declares the same order at the top of its stylesheet, which covers a product that loads the
  theme first; declaring it yourself is what guarantees it.

### Without React

A vanilla TypeScript version of the kit is planned as a separate repository, ported from this
one and sharing its styles, logic and tests. See
[`docs/plans/react-first-with-ported-vanilla.md`](./docs/plans/react-first-with-ported-vanilla.md).

Documentation lives in [`docs/`](./docs/README.md): component guides, schema references, the
build playbook and plans.

## Development

### Prerequisites

- Node.js 24+
- pnpm (enabled via `corepack enable`)

### Setup

```bash
pnpm install
```

### Scripts

```bash
pnpm build        # Build all packages (via Turborepo)
pnpm typecheck    # Type-check all packages
pnpm check        # Run all Biome checks (lint + format + import sorting)
pnpm check:fix    # Auto-fix all Biome issues
pnpm lint         # Lint only
pnpm lint:fix     # Lint and auto-fix
pnpm format       # Format all files
pnpm test         # Each package's own tests
pnpm storybook    # Storybook on :6006: every component's page, for React or no framework
pnpm test:stories # Every story as a test, in Chromium
```

### Storybook

A component's stories are its examples, its documentation page and the tests of what it draws.
Each story is drawn with React and with no framework, the two are compared, and the result is
compared with a recorded file in `packages/<name>/baselines/`. See
[`docs/storybook.md`](./docs/storybook.md).

The stories run in Chromium. Install it once with `pnpm exec playwright install chromium`.

### Linting & Formatting

This project uses [Biome](https://biomejs.dev/) for linting, formatting, and import sorting — configured in `biome.json` at the repo root.

#### VS Code Setup

1. Install the [Biome extension](https://marketplace.visualstudio.com/items?itemName=biomejs.biome) from the VS Code marketplace.
2. Add the following to your workspace or user `settings.json`:

```json
{
  "editor.defaultFormatter": "biomejs.biome",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "quickfix.biome": "explicit",
    "source.organizeImports.biome": "explicit"
  }
}
```

This gives you format-on-save, auto-fix lint issues, and import sorting on every save.

### Adding a changeset

```bash
pnpm changeset
```

### Project structure

```
packages/
  build-config/     # Shared Vite 8 library config (internal, not published)
  button/           # @future-standard-ui/button
  theme/            # @future-standard-ui/theme
  ui-kit/           # @future-standard-ui/ui-kit
```

### Creating a new component package

1. Copy an existing package directory (e.g. `packages/button`)
2. Update `package.json` with the new package name and dependencies
3. Update `vite.config.ts` — add any inter-package deps to `additionalExternal`
4. Add the component to `packages/ui-kit/src/index.ts`
