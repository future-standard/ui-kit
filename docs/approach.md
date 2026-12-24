# How this kit is built

The one-page version: what the kit is, how a component is put together, how it is documented and
tested, and what is still to be decided. Each section points to the document that has the detail.

Status, 2026-12-14: this describes the branch `feature/react-first`, **an experiment**. It may
be taken through to the production kit, or what is learned may be redone from `main`. An earlier
direction, one framework-free source drawn by two renderers, is pinned on
`feature/table-framework-free-core-with-storybook` and described by the same file there.

---

## 1. What the kit is

`@future-standard-ui` is a React 19 component library. Some future products must not depend on
React, to reduce their exploit surface, and the kit has to serve them too.

The direction being tried: **build every component in React first, in this repository, and port
it to a vanilla TypeScript kit that lives in a repository of its own.** The port is done by
Claude when a change lands on `main`, and is judged by tests the two kits share.

```
   this repository (React)                         the vanilla repository (to come)
   ─────────────────────────                       ──────────────────────
   Button.tsx, Table.tsx …   ── ported by Claude ──▶  Button.tsx, Table.tsx …   (no React)
   CSS modules, theme        ── copied as they are ─▶  the same files
   logic (src/core/)         ── copied as they are ─▶  the same files
   stories, recorded output  ── copied as they are ─▶  the same files: the port passes or fails
```

- **The React kit is ordinary React**, as in `scorer-ui-kit`: components, and the hooks React
  projects need.
- **The vanilla kit is components.** What a component needs in order to work is ported; state
  management beyond that is the choice of whoever uses it. It comes with a basic renderer as an
  example, which a project may replace.

Plan, decisions and phases:
[React first, with a ported vanilla kit](./plans/react-first-with-ported-vanilla.md). The two
repositories and the porting workflow as a diagram:
[react-first-architecture.pdf](./diagrams/react-first-architecture.pdf).

## 2. What a component consists of

```
packages/button/
  src/
    Button.tsx            the component: its markup, its props
    Button.module.css     its styles
    index.ts              what the package exports
    Button.stories.tsx    its examples: the docs page, and the tests of what it draws
    Button.test.tsx       only what a story cannot check
  baselines/              what each story draws, recorded
```

A component with state adds a hook that holds it, and a `core/` folder of plain functions the
hook and the components call:

```
packages/table/src/
  useTable.ts             the hook that holds the table's state (useState)
  core/                   rules and calculations: the next sort after a click, building the rows,
                          formatting, validation, the types. No React, and no state
  Table.tsx               the parts (Table.Root, Table.Row, …), each with its own markup
  DataTable.tsx           the table for the common case, built from the parts
  cells/                  the 16 standard cells
```

**Rules:**

- A component is ordinary React with its native element's props passed through.
- **State is held by React, in a hook.** Rules and calculations are plain functions in `core/`,
  with no React in them (the linter enforces this). That folder is copied to the vanilla kit
  unchanged, so a rule written there is written once for both kits.
- The same element with optional content is a setting (an icon, loading); a different structure
  or behaviour is its own component.
- Styles, the pattern from PR #12: CSS modules in `@layer component`, state as `data-*`
  attributes, an un-hashed `data-ui="<part>"` on every part for a product to override in
  `@layer overrides`, which the product declares after `component`. The vanilla kit uses the
  same files.
- Custom properties: a component's own values are private, `--_<thing>` (`--_height`,
  `--_background-color`), and each reads a theme token, which is public and named
  component-first, one per variant where it varies (`--button-small-height`,
  `--button-secondary-background-color`). Retheme through the tokens; change one instance by
  setting its own values in `@layer overrides`. The theme never sets values on a component's
  element.

The full list, for anyone changing the code, is [`CLAUDE.md`](../CLAUDE.md). The smallest
example is [the button](./components/button/README.md).

## 3. How it is documented

**Storybook is the documentation hub** (`pnpm storybook`). Every component gets the same page,
generated: what it is, installation, import, props, examples with their code.

Nobody writes that page. A component's stories file lists its examples as settings, and the
page, the props table (from the TypeScript types and their comments) and the code (from the
settings) are produced from it.

Longer writing (a guide, a schema reference) is markdown in `docs/`, shown in Storybook under
Guides.

Storybook is also the only place examples live: there is no separate example app. What a screen
around a component would do, such as a server sorting a table's rows, is played by Storybook
itself, so nothing else has to run.

**In Figma**, a table is not drawn by hand. It is generated from the same schema the code
takes: [Tables in Figma: the generator](./playbooks/figma-table-workflow.md).

Detail: [Storybook: how it is put together](./storybook.md).

## 4. How it is tested

| What | Where |
|---|---|
| What a component draws in every state, and what pressing or clicking it does | **Its stories**, run in a real browser. What each one draws is compared with a recorded file |
| What a recording of markup cannot show: a `ref`, a hook, React content, state held in React | The package's own tests |
| Rules and calculations: the next sort, selection, building rows, validation, formatters | The package's own tests, beside them in `core/` |
| The state a hook holds: what it keeps, what the screen controls, what it reports | The package's own tests, of the hook |

The recorded files (`packages/<name>/baselines/`) do two jobs. Here, a component cannot start
drawing something different without a file changing, and a file changes only on purpose. And
they do not depend on what drew the markup, so **they are the test a port has to pass**: the
vanilla kit runs the same stories against the same files.

That is also the limit of the approach. The two kits are the same only as far as the tests say,
so a behaviour that matters has to be in a story here before it can be relied on there.

```bash
pnpm run check          # lint, format, the kit's own rules
pnpm run typecheck
pnpm run test           # each package's own tests
pnpm test:stories       # every story, against the recorded files
```

## 5. Decided, and still open

| | Status | Where |
|---|---|---|
| Build in React first; port to a vanilla kit in its own repository | **Being tried.** Phase 1 built | [The plan](./plans/react-first-with-ported-vanilla.md) |
| One framework-free source drawn by two renderers | Pinned on `feature/table-framework-free-core-with-storybook`, the strongest version of that idea | [Architecture options](./diagrams/table-architecture-options.pdf) |
| The vanilla kit: components, React's prop names, a basic renderer as an example | Decided, 2026-12-14. **Built** for the button and the table, in `../ui-kit-vanilla`: all 42 stories pass there unchanged | The plan, sections 5 and 14 |
| Rules and calculations in plain TypeScript, copied and not ported; state held by React hooks | Decided, 2026-12-14. Done for the table | The plan, sections 5 and 9 |
| The table as one package | Decided, 2026-12-14. Done | |
| One `Button` with optional icon and loading | Decided, 2026-12-11 | [Button](./components/button/README.md) |
| Storybook as the documentation hub; tests of what is drawn live in stories | Decided, 2026-12-11 | [Storybook plan](./plans/storybook.md) |
| Storybook is the only place examples live; no example app | Decided, 2026-12-14. Done | The plan, section 10.2 |
| What is left open in the React kit before the vanilla kit starts | Listed, 2026-12-14 | The plan, section 12 |
| How and when a port runs, and where ports land | Open. To be shown as a proof of concept in Phase 3 | The plan, sections 3.6 and 5 |
| Where the longer documents show in Storybook | To review | [Storybook plan](./plans/storybook.md), section 7 |
| Button colours that fail the contrast check | Open | [Storybook plan](./plans/storybook.md), section 5 |

## 6. Making a change

1. Read [`CLAUDE.md`](../CLAUDE.md).
2. Change the component. If the change is logic, it goes in `core/`.
3. Add or change a story for it. `pnpm storybook` shows it.
4. Run the four commands above. If a recorded file changed, look at the diff: it is exactly what
   users of the kit will get that they did not get before, and what the vanilla kit will have to
   reproduce.
5. Write the decision down where it belongs: a rule in `CLAUDE.md`, a reason in the plan, a
   lesson in the playbook's log.
