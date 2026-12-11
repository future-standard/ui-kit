# CLAUDE.md

## Project

pnpm monorepo (Turborepo) for `@future-standard-ui` React 19 component library.

## Commands

```bash
pnpm install          # Install deps
pnpm run build        # Build all packages
pnpm run typecheck    # Type-check all packages
pnpm run test         # Vitest across packages (Turbo)
pnpm storybook        # Storybook on :6006: docs page per component, React or no framework
pnpm test:stories     # Every story as a test, in Chromium
pnpm run check        # Biome: lint + format + import sorting
pnpm run check:fix    # Biome: auto-fix all
pnpm run lint         # Lint only
pnpm run format       # Format only
pnpm biome check .    # Direct biome check
```

Always use `pnpm` — never `npx`.

## Code style

- Biome for linting/formatting (config in `biome.json`)
- Single quotes everywhere (JS, JSX)
- 2-space indent, 100 char line width, LF line endings
- Semicolons always, trailing commas (ES5)
- Arrow functions, not `function` declarations: `export const name = (…) => { … };` for components, hooks and helpers alike. `pnpm run check` fails on a `function` declaration (rule in `biome-plugins/arrow-functions.grit`); generators are the only exception

## Structure

- `packages/` — published packages (`view`, `button`, `theme`, `table-core`, `table`, `table-cells`, `table-dom`, `tables`, `ui-kit`, `build-config`) plus the private `table-testkit` (shared scenarios and the baselines every table renderer must match)
- `apps/dev/` — dev app for testing components
- `.storybook/` — exploration (see `docs/plans/storybook.md`): one Storybook for the kit, the documentation hub. A stories file gives the React component, `parameters.plain` (how to build the framework-free form from a story's settings) and its stories; nothing else. Write one example per thing that varies, showing every value together with `parameters.each` (Designs, Sizes), not one story per value. The sidebar lists Docs, `Default` and one story per feature that changes what the component is made of (an icon, loading); tag stories that are only values of a setting `!dev` so a control covers them, behaviour-only states `!dev` and `!autodocs`, and compositions `composition`. The shared setup generates the docs page (`DocsPage.tsx`: install, import, props, variants with code, used together), the code under each example in React or no-framework form (`snippets.ts`), and draws and compares both forms after every story (`renderers.tsx`). Titles start with `Components/` or `Blocks/`
- `apps/plain/` — the table with no React and no build step (`pnpm build && pnpm plain`); keep it working, it is the proof the framework-free packages load on their own
- Scope: `@future-standard-ui`
- Shared Vite build config in `packages/build-config`
- Docs index: `docs/README.md`. Table docs in `docs/components/table/` (guide, schema, DOM contract, cells); plan in `docs/plans/table.md`; process in `docs/playbooks/building-a-component.md` — follow the playbook when adding a component. Figma work: `docs/playbooks/figma-table-workflow.md` + `docs/figma/table-build-state.json` (IDs; load figma-use and figma-generate-library skills first)
- `pnpm dev` serves `apps/dev` example pages (hash routes, e.g. `#/table-cameras`); build packages first, the app resolves workspace packages from `dist`
- CSS modules with `vite-plugin-lib-inject-css` (CSS auto-injected on import — no separate style.css import needed for component packages)
- **Every component is offered with no framework and with React.** A component is written once as a *description* (plain data saying which elements to draw); `@future-standard-ui/view` holds the format, its JSX runtime and the two generic renderers (`view/dom`, `view/react`). The React component holds no markup: it draws the description and layers the consumer's props on it. `packages/button` is the smallest complete example; follow it for a new component
- What becomes a setting and what becomes a component: the same element with optional content is a setting (an icon, a loading state on `Button`); a different structure or behaviour is its own component (a split button, a toggle). Do not add a component that only wraps another to switch one thing on
- An ordinary component is one package with two entries: the root is the React component, `<package>/core` is the framework-free component (`describe.ts(x)` + `core.ts`), `<package>/styles.css` its stylesheet. The table is split into packages instead (`table-core`, `table-cells`, `table-dom` framework-free; `table` React)
- Framework-free code imports no React and no CSS from JavaScript; the React entry imports `<package>/styles.css` so React users still get styles with the component. `pnpm run check` fails if a framework-free file (`view` except `react.ts`, `table-core`, `table-cells`, `table-dom`, any `describe` or `core` file, `apps/plain`) imports React
- JSX in `describe` files, `table-core` and `table-cells` is **not React**: it compiles to plain description objects through `@future-standard-ui/view/jsx-runtime` (HTML attribute names such as `class`, no hooks, no state). A file opts in with a first line of `/** @jsxImportSource @future-standard-ui/view */`
- Renderers are held to the same output by recorded baselines (`packages/<component>/baselines/`, `packages/table-testkit/baselines/`). Converting an existing React component: record its output first, commit, then convert; both renderers must reproduce the file without re-recording
- Both table renderers must match the recorded baselines in `packages/table-testkit/baselines/`; re-record on purpose with `pnpm --filter @future-standard-ui/table-testkit exec vitest run -u` and review the diff
