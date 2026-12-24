# @future-standard-ui UI Kit

A React 19 component library built as independently versioned, individually installable packages.

## Packages

| Package | Description |
|---|---|
| `@future-standard-ui/button` | Button: a label, an icon or both, in any design and size, with a loading state |
| `@future-standard-ui/table` | Schema-driven data table: `DataTable`, composable parts, `useTable`, the standard cells. Its logic is plain TypeScript, also importable as `@future-standard-ui/table/core` |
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
import { Button, DataTable } from '@future-standard-ui/ui-kit';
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

### Releasing

This project uses [changesets](https://github.com/changesets/changesets) for versioning and npm [Trusted Publishers](https://docs.npmjs.com/trusted-publishers) for tokenless publishing via OIDC.

#### Adding a changeset

Run this when you make a change that should be released:

```bash
pnpm changeset
```

Follow the prompts to select which packages changed and whether it's a patch, minor, or major bump. Commit the generated changeset file with your PR.

#### Stable release

1. Changesets accumulate on `main` as PRs are merged
2. The Publish workflow opens, and keeps up to date, a "chore: version packages" PR that bumps versions and updates changelogs
3. Review and merge that PR. This publishes to npm under the `latest` tag, then publishes the Code Connect templates to Figma

GitHub does not run CI on a PR opened by a workflow. To run it, close and reopen the version PR.

#### Beta release

Two ways to publish a beta:

**Option A — Manual dispatch:** Go to Actions > "Publish Beta" > "Run workflow". Pick the identifier (`beta`, `alpha`, `rc`) and the branch to publish from.

**Option B — Push to a release branch:** Push to the `beta` or `rc` branch and the workflow runs automatically, using the branch name as the identifier.

Either way, packages with pending changesets are published under the pre-release tag. The version is the next one, with the identifier and the date and time, so each run publishes a new version and nothing is committed:

```bash
npm install @future-standard-ui/button@beta
npm install @future-standard-ui/button@1.2.0-beta.20270115093000  # specific version
```

**Beta release from a feature branch:**

1. Create your changesets as usual (`pnpm changeset`)
2. Push your branch to `beta`: `git push origin my-feature:beta`

#### Setting up trusted publishers

Each package needs a trusted publisher on npmjs.com so GitHub Actions can publish without tokens. This discovers all publishable packages in the workspace, checks which ones are already configured, and sets up the rest:

```bash
pnpm setup-trust
```

Run it from an up-to-date `main`, signed in to npm (`npm login`) with publish rights to `@future-standard-ui`. A package must exist on npm before it can have a trusted publisher, so a new package is first published from your machine at its current version. Run this whenever you add a package; it skips the ones already configured.

### Publishing to Figma

[Code Connect](https://developers.figma.com/docs/code-connect/) shows a component's real code in Figma's Dev Mode. The templates are the `*.figma.ts` files beside the components. The **Publish to Figma** workflow (`.github/workflows/publish-figma.yml`) publishes them, and everyone in the Figma organisation sees the result immediately. It only runs from `main`:

- **After a stable npm release**, called by the release workflow, so Figma shows the props of the version people can install. Beta releases do not call it.
- **By hand**, from **Actions > Publish to Figma > Run workflow**, for example to fix a wrong snippet between releases.

To check the templates without publishing, run `pnpm typecheck:figma`, or `pnpm figma:connect --dry-run` with a token in `FIGMA_ACCESS_TOKEN` (the shell, or a git-ignored `.env` file at the root).

Publishing does not remove mappings. Before deleting a template, unpublish it with `pnpm figma connect unpublish --node <figma url> --label React`.

#### Figma token

The workflow reads its token from the `FIGMA_ACCESS_TOKEN` GitHub Actions secret. The token expires and has to be replaced by hand.

| Token | Lifetime | Created by |
|---|---|---|
| Figma CLI token (recommended): belongs to the organisation, not to a person | Up to 365 days | A Figma organisation admin |
| Personal access token: stops working if its owner loses access | Up to 90 days | Anyone with a Dev or Full seat and access to the library |

To set it up, or to replace it before it expires:

1. Create the new token.
   - **Figma CLI token:** open <https://www.figma.com/developers/tokens> as an admin and use the **Figma CLI** tab. Its scopes are fixed.
   - **Personal access token:** in Figma, open **Settings > Security > Personal access tokens > Generate new token**. Set **Code Connect** to Write and **File content** to Read.
2. Copy it straight away, because Figma shows it only once.
3. In GitHub, open **Settings > Secrets and variables > Actions** and create or update `FIGMA_ACCESS_TOKEN`. Never commit the token or paste it into a chat, an issue or a pull request.
4. Set a reminder for a week before the new token expires.
5. Revoke the old token in Figma.

If a run failed because of the token, replace it, then open the run in GitHub Actions and choose **Re-run failed jobs**.

### CI/CD

| Workflow | Trigger | Description |
|---|---|---|
| CI | Pull request | Biome checks, build, typecheck, tests, stories |
| PR Deploy Preview | Pull request | Deploys a Storybook preview to GitHub Pages |
| Deploy gh-pages | Push to main | Deploys Storybook to GitHub Pages, cleans up stale PR previews |
| Publish | Push to main | Creates version PR or publishes to npm, then to Figma |
| Publish to Figma | Called by Publish, or manual dispatch | Publishes the Code Connect templates |
| Publish Beta | Manual dispatch or push to `beta`/`rc` branch | Publishes beta/alpha/rc to npm |

### Project structure

```
packages/
  build-config/     # Shared Vite 8 library config (internal, not published)
  button/           # @future-standard-ui/button
  theme/            # @future-standard-ui/theme
  table/            # @future-standard-ui/table (logic in src/core/, also @future-standard-ui/table/core)
  ui-kit/           # @future-standard-ui/ui-kit
```

### Creating a new component package

1. Copy an existing package directory (e.g. `packages/button`)
2. Update `package.json` with the new package name, `repository.directory` and dependencies
3. Update `vite.config.ts` — add any inter-package deps to `additionalExternal`
4. Add the component to `packages/ui-kit/src/index.ts`
5. Run `pnpm setup-trust` to configure npm trusted publishers for the new package
