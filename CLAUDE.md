# CLAUDE.md

## Project

pnpm monorepo (Turborepo) for `@future-standard-ui` React 19 component library.

## Commands

```bash
pnpm install          # Install deps
pnpm run build        # Build all packages
pnpm run typecheck    # Type-check all packages
pnpm run test         # Vitest across packages (Turbo)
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

- `packages/` — published packages (`button`, `icon-button`, `loading-button`, `theme`, `table-core`, `table`, `table-cells`, `table-dom`, `tables`, `ui-kit`, `build-config`) plus the private `table-testkit` (shared scenarios and the baselines every table renderer must match)
- `apps/dev/` — dev app for testing components
- `apps/plain/` — the table with no React and no build step (`pnpm build && pnpm plain`); keep it working, it is the proof the framework-free packages load on their own
- Scope: `@future-standard-ui`
- Shared Vite build config in `packages/build-config`
- Docs index: `docs/README.md`. Table docs in `docs/components/table/` (guide, schema, DOM contract, cells); plan in `docs/plans/table.md`; process in `docs/playbooks/building-a-component.md` — follow the playbook when adding a component. Figma work: `docs/playbooks/figma-table-workflow.md` + `docs/figma/table-build-state.json` (IDs; load figma-use and figma-generate-library skills first)
- `pnpm dev` serves `apps/dev` example pages (hash routes, e.g. `#/table-cameras`); build packages first, the app resolves workspace packages from `dist`
- CSS modules with `vite-plugin-lib-inject-css` (CSS auto-injected on import — no separate style.css import needed for component packages)
- Framework-free packages (`table-core`, `table-cells`, `table-dom`, the root of `theme`) import no framework and no CSS from JavaScript; they export `<package>/styles.css`, and the React packages import it. Do not add a React import to them
- JSX in `table-core` and `table-cells` is **not React**: it compiles to plain description objects through `@future-standard-ui/table-core/jsx-runtime` (HTML attribute names such as `class`, no hooks, no state). All table markup lives in `packages/table-core/src/describe.tsx` and the cells in `packages/table-cells/src/cells/`; the React parts in `packages/table/src/Table.tsx` only draw those descriptions
- Both table renderers must match the recorded baselines in `packages/table-testkit/baselines/`; re-record on purpose with `pnpm --filter @future-standard-ui/table-testkit exec vitest run -u` and review the diff
