# Documentation

Everything a human or an agent needs to use, extend, or design against this kit. The code is the
source of truth; these pages explain it.

## Start here

| I want to… | Read |
|---|---|
| Understand how this kit is built and why, on one page | [How this kit is built](./approach.md) |
| See the two repositories and the porting workflow as a diagram, on two pages | [Architecture: React first, with a ported plain JS kit](./diagrams/react-first-architecture.pdf) (source: `.html` beside it) |
| Follow the process for building a component, with its lessons log | [Building a Component playbook](./playbooks/building-a-component.md) |
| Use the table | [Table guide](./components/table/README.md) |
| Generate a table schema fast (agents start here) | [Schema quickstart](./components/table/schema-quickstart.md) · [JSON Schema](../packages/table/schema/table.schema.json) |
| Look up every schema property | [Schema reference](./components/table/schema.md) |
| Configure cells from JSON | [Standard cells](./components/table/cells.md) |
| Style or override a table, or see the markup a product may rely on | [DOM contract](./components/table/dom-contract.md) |
| Build a table in Figma from a schema: what the generator does and how to use it | [Tables in Figma: the generator](./playbooks/figma-table-workflow.md) · [the record of the Figma file](./figma/table-build-state.json) |
| Reconcile design and code values | [Consolidation log](./plans/design-code-consolidation.md) |
| See the plan and the decisions behind it | [Table plan](./plans/table.md) |
| See the plan for the earlier framework-free rebuild (React and plain-DOM renderers over one core), now pinned on its own branch | [Framework-free core plan](./plans/table-framework-free-core.md) |
| See the direction being tried: components built in React first, and ported by Claude to a vanilla TypeScript kit in its own repository | [React first, with a ported vanilla kit](./plans/react-first-with-ported-vanilla.md) |
| See what using the kit inside a product that keeps the V3 kit took: every conflict and concession from the mlit-cctv test, with causes and actions | [Using the kit alongside the V3 kit](./plans/alongside-v3.md) |
| Write stories for a component, or understand how the docs pages and the tests of what a component draws are produced | [Storybook: how it is put together](./storybook.md) |
| See what Storybook has to do for the kit, the decisions made and what building it for the button and the table found | [Storybook requirements, decisions and findings](./plans/storybook.md) |
| See the starting point before the framework-free rebuild: what was missing without React (historical) | [Core vs React diagram](./diagrams/table-core-vs-react.pdf) (source: `.html` beside it) |
| See the architecture options as they were put before the React-first direction: framework-free source with two renderers, or React only (historical) | [Architecture options](./diagrams/table-architecture-options.pdf) (source: `.html` beside it) |
| Read the same options on the smallest example, the buttons (historical: written when there were three button components; they are one `Button` now) | [Architecture options, the buttons](./diagrams/button-architecture-options.pdf) (source: `.html` beside it) |
| Use the button, and see the smallest example of how a component is built | [Button](./components/button/README.md) |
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
  figma/                     the record of the Figma file (ids), and example schemas for the generator
  diagrams/                  architecture diagrams (PDF with its HTML source)
```

## Conventions

- **Guides follow one format**: installation, import, usage, props, composing from the parts,
  overrides, accessibility, known limits, migration. The table guide is the template.
- **Decisions live in plans**, with a *why* per row. When a decision changes, the plan changes.
- **Lessons live in the playbook** with a date. If something bit us, it is written down.
- **Schemas are JSON**. Anything documented under "runtime options" is code; everything else
  should round-trip through `JSON.stringify`.
- **Examples live in Storybook** (`pnpm storybook`): a component's stories are its examples, its
  docs page and the tests of what it draws. There is no separate example app.
- **Longer documents stay markdown here** and are shown in Storybook under Guides: the table's
  guides and the Figma generator's.

## Coming next

Figma library + Code Connect per component, Filters and Pagination against the list-view state
contract in the table plan, Blocks in Storybook. `llms.txt` at the repo root points agents here.
