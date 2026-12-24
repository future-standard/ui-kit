# CLAUDE.md

## Project

pnpm monorepo (Turborepo) for `@future-standard-ui`, a React 19 component library.

The branch `feature/react-first` is an experiment in a direction: **components are built in
React first, in this repository; a vanilla TypeScript kit in its own repository is ported from
them.** Read
`docs/approach.md` (one page) before changing anything, and
`docs/plans/react-first-with-ported-vanilla.md` for the decisions and the phases.

## Commands

```bash
pnpm install          # Install deps
pnpm run build        # Build all packages
pnpm run typecheck    # Type-check all packages
pnpm run test         # Vitest across packages (Turbo)
pnpm storybook        # Storybook on :6006: a docs page per component, with its examples
pnpm build-storybook  # Storybook as a static site (what the published page shows)
pnpm test:stories     # Every story as a test, in Chromium, against its recorded file
pnpm typecheck:stories # Type-check the stories and .storybook
pnpm run check        # Biome: lint + format + import sorting
pnpm run check:fix    # Biome: auto-fix all
pnpm run lint         # Lint only
pnpm run format       # Format only
pnpm biome check .    # Direct biome check
pnpm figma:table      # Write the script that builds a table in Figma from a schema (see the Figma guide)
pnpm typecheck:figma  # Type-check the Code Connect templates (*.figma.ts)
pnpm figma:connect    # Publish the Code Connect templates to Figma. The `Publish to Figma` workflow runs it; do not run it by hand unless asked (README, "Publishing to Figma")
```

Always use `pnpm` — never `npx`.

## Code style

- Biome for linting/formatting (config in `biome.json`)
- Single quotes everywhere (JS, JSX)
- 2-space indent, 100 char line width, LF line endings
- Semicolons always, trailing commas (ES5)
- Arrow functions, not `function` declarations: `export const name = (…) => { … };` for components, hooks and helpers alike. `pnpm run check` fails on a `function` declaration (rule in `biome-plugins/arrow-functions.grit`); generators are the only exception

## Structure

- `packages/` — `button`, `table`, `theme`, `ui-kit` (re-exports everything), `build-config`. Scope: `@future-standard-ui`
- **Shared with the vanilla kit** (`../ui-kit-vanilla`, on GitHub as `future-standard/ui-kit-plain-js`, which copies them unchanged with `pnpm sync` and fails if its copy differs): the CSS modules, the theme's stylesheets and `theme.ts`, the stories files, the recorded files, and in `.storybook/` `recording.ts`, `serialize.ts`, `snippets.ts`, `DocsPage.tsx`, `DocsContainer.tsx`, `theme.ts`, `preview.css`, `product.css`. The list is the vanilla repo's `scripts/shared.mjs`. Keep React out of the shared Storybook files other than the two docs page files, which say on their first line that their JSX is React's
- `.storybook/` — one Storybook for the kit: the documentation hub, the only place examples live (there is no separate example app), and where what a component draws is tested. **Read `docs/storybook.md` before writing stories or changing the setup**
- Docs index: `docs/README.md`. The approach on one page: `docs/approach.md`. Process: `docs/playbooks/building-a-component.md`. Table docs in `docs/components/table/`
- `scripts/figma/` — the generator that builds a table in Figma from a table schema (`pnpm figma:table`, `pnpm figma:icons`). **Read `docs/playbooks/figma-table-workflow.md` before using it or touching the Figma file.** A change to the schema's shape is made in the table, the example schemas in `docs/figma/examples/` and the generator together
- CSS modules, with the stylesheet injected by the built JavaScript (`vite-plugin-lib-inject-css`): importing a component brings its styles
- Shared Vite build config in `packages/build-config`

## How components are written

- **Ordinary React.** A component is a `.tsx` file with its own markup, a CSS module beside it, and its native element's props passed through (`className`, `ref`, `aria-*`, handlers). Hooks that serve React projects belong in the kit (`useTable`, `useThemeToggle`), exported from the package they belong to, as in `scorer-ui-kit`
- **State is held by React**, in a hook (`useTable` holds the table's sorting, selection, open rows and so on, with `useState`). Not in a store of our own. A hook returns plain values and actions (`table.rows`, `table.toggleSort`), not getter functions
- **Rules and calculations are plain functions in the package's `src/core/` folder**: what the next sort is after a click, what "select all" means, building the rows, formatting, validation, and the types. No React and no CSS imports there (`pnpm run check` fails on one). The hook and the components call them. `packages/table/src/core/` is the example; it is also importable as `@future-standard-ui/table/core`. This folder is copied, unchanged, to the vanilla kit, so a rule written there is written once for both
- **A component file is markup; a hook is state.** If either grows a rule or a sum that could be tested by calling a function and looking at what comes back, move it to `core/`
- What becomes a setting and what becomes a component: the same element with optional content is a setting (an icon, a loading state on `Button`); a different structure or behaviour is its own component (a split button, a toggle). Do not add a component that only wraps another to switch one thing on
- One package per component. The table is one package: `DataTable`, the `Table.*` parts, `useTable`, the standard cells and the logic
- Styling contract (the pattern from PR #12): `@layer component`, and a product's own changes in `@layer overrides`, declared after it (`@layer component, overrides;`, first in the product's stylesheet; the theme declares it too); state as `data-*` attributes, not modifier classes; an un-hashed `data-ui="<part>"` on every part, the parts of child components included (unique across packages, checked by `pnpm run check`); colour only through the theme's tokens
- **Custom properties: a component's own values are `--_<thing>`; the theme's tokens are named
  component-first.** The pattern from PR #12:
  - **A component's own values are private, `--_<thing>`** (`--_height`, `--_row-height`,
    `--_background-color`): set on the component's root, or on the part that owns them, and
    read only inside the component. A component sets every `--_` value it reads, so one placed
    inside another never takes the outer one's.
  - **A value a product may want to change is a token in the theme**, public and named
    component-first (`packages/theme/src/`: `components.css` for sizes, `colors.aliases.css` for
    colour): `--button-normal-height`, `--button-secondary-background-color`.
  - **Where a value depends on a variant** (a size, a design, a density, an appearance), the theme
    has one token per variant, `--<component>-<variant>-<thing>`, and the component's own value
    reads the standard variant's token, then switches by attribute:
    `--_height: var(--button-normal-height);` and
    `&[data-size="small"] { --_height: var(--button-small-height); }`;
    `--_background-color: var(--button-primary-background-color);` and
    `&[data-design="secondary"] { --_background-color: var(--button-secondary-background-color); }`.
  - **The theme never sets a value on a component's own element** (no `[data-design]` rules in
    the theme): its stylesheet is not in a layer, so such a rule would beat a product's
    `@layer overrides`.
  - **Retheming goes through the tokens** (every instance); **changing one instance sets its own
    values** (`--_<thing>`), or a token, on it in `@layer overrides`.
  - **A value that belongs to one instance** (a table's maximum height, a pinned column's
    offset) is set by the component on that element, as one of its own: `--_max-height`.

## Stories and tests

- A stories file gives the React component and its stories, each only settings (`args`). No rendering code and no test harness: the shared setup draws the story, writes the docs page and the code under each example, and records and checks what was drawn
- Write one example per thing that varies, showing every value together with `parameters.each` (Designs, Sizes), not one story per value. The sidebar lists Docs, `Default` and one story per feature that changes what the component is made of, named for that feature (`With an icon`, `Loading`; for the table: `Pinned columns`, `Expandable rows`, `Sticky header`, `States`, `Responsive`, `Sorted by a server`), not for an area of the component
- Tags: `!dev` for an example of one setting's values (Docs page only); `test-only` for a behaviour or a scripted scenario kept for the tests (off the Docs page, behind the sidebar's filter); `composition` for the component used with others
- **Stories hold settings and scripted steps only: no hooks, nothing that needs React to run.** The same stories files are meant to be used, unchanged, by the vanilla kit
- **What the screen around a component does is played by Storybook** (`parameters.respond`: plain functions by callback name). A table sorted by a server is shown this way, with no server running; a scripted `wait: 'response'` step records it. Do not write a wrapper component with state for this
- An example that needs code of its own (the table's parts composed by hand) is a small component in the package's `src/examples/` folder, with a story that is still only settings
- Every story is recorded in `packages/<name>/baselines/<story id>.txt` and must match it. A recorded file changes only on purpose: `pnpm test:stories -u`, then review the diff like code. Commit a new story's file with it; delete the file of a story you remove or rename. **The recorded files are the contract the vanilla port has to meet**, so a behaviour that matters must be in a story before it can be relied on there
- What a component draws, and what pressing or clicking it does, is tested by its stories. A package's own tests (`*.test.ts(x)`) are for what a recording of markup cannot show (a `ref`, a hook, React content, state held in React) and for logic with nothing to draw. Do not add a test that draws a component and asserts on its markup; add or extend a story
- Titles start with `Components/` or `Blocks/`. A page that belongs to a component sits under it (`Components/Table/Cells`). Longer documents stay markdown in `docs/` and are shown under Guides by a few lines in `.storybook/guides/`
- Before calling a change done: `pnpm run check`, `pnpm run typecheck`, `pnpm run test`, `pnpm typecheck:stories`, `pnpm test:stories`
