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

## Structure

- `packages/` — published packages (`button`, `icon-button`, `loading-button`, `theme`, `table-core`, `table`, `table-cells`, `table-dom`, `tables`, `ui-kit`, `build-config`) plus the private `table-testkit` (shared scenarios and the baselines every table renderer must match)
- `apps/dev/` — dev app for testing components
- Scope: `@future-standard-ui`
- Shared Vite build config in `packages/build-config`
- Docs index: `docs/README.md`. Table docs in `docs/components/table/` (guide, schema, DOM contract, cells); plan in `docs/plans/table.md`; process in `docs/playbooks/building-a-component.md` — follow the playbook when adding a component. Figma work: `docs/playbooks/figma-table-workflow.md` + `docs/figma/table-build-state.json` (IDs; load figma-use and figma-generate-library skills first)
- `pnpm dev` serves `apps/dev` example pages (hash routes, e.g. `#/table-cameras`); build packages first, the app resolves workspace packages from `dist`
- CSS modules with `vite-plugin-lib-inject-css` (CSS auto-injected on import — no separate style.css import needed for component packages)
