# Documentation

Everything a human or an agent needs to use, extend, or design against this kit. The code is the
source of truth; these pages explain it.

## Start here

| I want to… | Read |
|---|---|
| Understand how this kit is built and why, on one page | [How this kit is built](./approach.md) |
| Follow the process for building a component, with its lessons log | [Building a Component playbook](./playbooks/building-a-component.md) |
| Use the table | [Table guide](./components/table/README.md) |
| Generate a table schema fast (agents start here) | [Schema quickstart](./components/table/schema-quickstart.md) · [JSON Schema](../packages/table-core/schema/table.schema.json) |
| Look up every schema property | [Schema reference](./components/table/schema.md) |
| Configure cells from JSON | [Standard cells](./components/table/cells.md) |
| Style or override a table, or render it without React | [DOM contract](./components/table/dom-contract.md) |
| Build a table in Figma with an agent | [Figma table workflow](./playbooks/figma-table-workflow.md) · [Figma build state](./figma/table-build-state.json) |
| Reconcile design and code values | [Consolidation log](./plans/design-code-consolidation.md) |
| See the plan and the decisions behind it | [Table plan](./plans/table.md) |
| See the plan for the framework-free rebuild (React and plain-DOM renderers over one core) | [Framework-free core plan](./plans/table-framework-free-core.md) |
| See the second direction being planned: components built in React first, and ported by Claude to a vanilla TypeScript kit in its own repository | [React first, with a ported vanilla kit](./plans/react-first-with-ported-vanilla.md) |
| Write stories for a component, or understand how the docs pages and the tests of what a component draws are produced | [Storybook: how it is put together](./storybook.md) |
| See what Storybook has to do for the kit, the decisions made and what building it for the button and the table found | [Storybook requirements, decisions and findings](./plans/storybook.md) |
| See the starting point before the framework-free rebuild: what was missing without React (historical) | [Core vs React diagram](./diagrams/table-core-vs-react.pdf) (source: `.html` beside it) |
| Decide the kit's architecture: framework-free source with two renderers, or React only (overview and real code for each) | [Architecture options](./diagrams/table-architecture-options.pdf) (source: `.html` beside it) |
| Read the same decision on the smallest example, the buttons (written when there were three button components; they are one `Button` now) | [Architecture options, the buttons](./diagrams/button-architecture-options.pdf) (source: `.html` beside it) |
| Use the button with or without React, and see the smallest example of how a component is built | [Button](./components/button/README.md) |
| Add a package or meta-package | [Meta-package strategy](./META_PACKAGES.md) |

## Layout

```
docs/
  README.md                  ← this index
  approach.md                how the kit is built, on one page: start here
  storybook.md               how Storybook is put together: stories, docs pages, recorded output
  META_PACKAGES.md           package grouping rules
  playbooks/                 how we build (process, lessons)
  plans/                     one plan per initiative, with decisions and phases
  components/<name>/         per-component: README (guide), schema, dom-contract, cells, …
  figma/                     Figma build state (node/variable IDs) for agents resuming Figma work
  diagrams/                  architecture diagrams (PDF with its HTML source)
```

## Conventions

- **Guides follow one format**: installation, import, usage, props, primitives, overrides,
  accessibility, known limits, migration. The table guide is the template.
- **Decisions live in plans**, with a *why* per row. When a decision changes, the plan changes.
- **Lessons live in the playbook** with a date. If something bit us, it is written down.
- **Schemas are JSON**. Anything documented under "runtime options" is code; everything else
  should round-trip through `JSON.stringify`.
- **Examples live in Storybook** (`pnpm storybook`): a component's stories are its examples, its
  docs page and the tests of what it draws. Whole-screen examples live in `apps/dev`, one hash
  route each (`pnpm build && pnpm dev`).
- **Longer documents stay markdown here** and are shown in Storybook under Guides.

## Coming next

Figma library + Code Connect per component, Filters and Pagination against the list-view state
contract in the table plan, Blocks in Storybook. `llms.txt` at the repo root points agents here.
