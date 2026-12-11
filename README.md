# @future-standard-ui UI Kit

A React 19 component library built as independently versioned, individually installable packages.

## Packages

| Package | Description |
|---|---|
| `@future-standard-ui/button` | Button: a label, an icon or both, in any design and size, with a loading state |
| `@future-standard-ui/table-core` | Framework-free table engine: schema, state, row model, DOM contract |
| `@future-standard-ui/table` | React table: schema-driven `DataTable` and composable primitives |
| `@future-standard-ui/table-cells` | Standard cell renderers configured from schema options |
| `@future-standard-ui/tables` | Meta-package: `table` + `table-cells` + `table-core` |
| `@future-standard-ui/theme` | Design tokens, fonts, colors, and dark mode support |
| `@future-standard-ui/ui-kit` | Kitchen-sink re-export of all components |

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

const App = () => <Button variant='primary'>Click me</Button>;
```

With the kitchen-sink package:

```tsx
import { Button, DataTable } from '@future-standard-ui/ui-kit';
```

CSS is automatically injected when you import a component — no separate style import needed.

### Without React

Every component is also offered with no framework. It describes itself as plain data and the
kit's plain-DOM renderer draws it:

```ts
import { describeButton } from '@future-standard-ui/button/core';
import { createRoot } from '@future-standard-ui/view/dom';

createRoot(document.querySelector('#save')).render(describeButton({ onClick: save }, 'Save'));
```

Load `@future-standard-ui/theme/styles.css` and each component's `styles.css`. `apps/plain` is a
page built this way with no React and no build step (`pnpm build && pnpm plain`).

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
  table-core/       # @future-standard-ui/table-core (no React)
  table/            # @future-standard-ui/table (React)
  table-cells/      # @future-standard-ui/table-cells (React)
  tables/           # @future-standard-ui/tables (meta-package)
  ui-kit/           # @future-standard-ui/ui-kit
```

### Creating a new component package

1. Copy an existing package directory (e.g. `packages/button`)
2. Update `package.json` with the new package name and dependencies
3. Update `vite.config.ts` — add any inter-package deps to `additionalExternal`
4. Add the component to `packages/ui-kit/src/index.ts`
