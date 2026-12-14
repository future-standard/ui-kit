# How this kit is built

The one-page version: what the kit is, how a component is put together, how it is documented and
tested, and what is still to be decided. Each section points to the document that has the detail.

> **2026-12-14.** A second direction is being planned: React first, with a vanilla kit ported
> from it in its own repository. This page describes the direction pinned before that. See
> [the plan](./plans/react-first-with-ported-vanilla.md).

Status, 2026-12-11: this describes the branch
`feature/table-framework-free-core-with-storybook`. The framework-free approach itself is
**proposed, not yet adopted**: the choice between it and a React-only kit is with the tech lead
(section 6).

---

## 1. What the kit is

`@future-standard-ui` is a component library whose every component is offered two ways:

- **with React 19**, for the products that use React;
- **with no framework**, for the products that must not depend on one.

Some future products have to cut open-source dependencies such as React to reduce their exploit
surface. The kit has to be usable in them without becoming two kits.

## 2. One source, two renderers

A component is written **once**, as a *description*: plain data saying which elements to draw,
with which attributes and handlers. Two small, generic renderers draw a description:

```
                      describe.tsx                     written once per component
                (options in, a description out)
                             │
              ┌──────────────┴──────────────┐
      view/react: renderView          view/dom: createRoot().render
        the React component             a page with no framework
```

The description is written as JSX, so it reads like a component, but it is **not React**: the
first line of the file sends its JSX to the kit's own runtime, which builds plain objects.

```tsx
/** @jsxImportSource @future-standard-ui/view */
export const describeButton = (options: ButtonOptions = {}, children?: ViewChild) => (
  <button
    type={options.type ?? 'button'}
    data-ui='button'
    data-design={options.design ?? 'primary'}
    class={styles.button}
    disabled={Boolean(options.disabled || options.loading)}
    onClick={options.onClick}
  >
    {children}
  </button>
);
```

The React component holds no markup. It asks for the description and draws it, with the
screen's own props layered on the element:

```tsx
export const Button = ({ children, icon, ...props }: ButtonProps) => {
  const { options, rest } = splitButtonOptions(props);
  return renderView(describeButton({ ...options, icon: content(icon) }, content(children)), rest);
};
```

So a change to what a component is made of happens in one place, and the two forms cannot drift.
(The snippet above is shortened; the real file is `packages/button/src/describe.tsx`.)

A component that keeps state (the table: sorting, selection, open rows) has a framework-free
core that holds the state and describes every part. React binds to it with a hook
(`useTable`); a plain page mounts it (`mountTable(element, options)`).

Detail: [button](./components/button/README.md), the smallest complete example ·
[framework-free core plan](./plans/table-framework-free-core.md) ·
[DOM contract](./components/table/dom-contract.md).

## 3. What a component consists of

```
packages/button/
  src/
    describe.tsx          the component, with no framework: options in, a description out
    Button.module.css     its styles
    Button.tsx            the React component: draws the description, adds your props
    core.ts               the framework-free entry      @future-standard-ui/button/core
    index.ts              the React entry                @future-standard-ui/button
    Button.stories.tsx    its examples: the docs page, and the tests of what it draws
    Button.test.tsx       only what a story cannot check
  baselines/              what each story draws, recorded
```

| Package entry | What it is | Needs React |
|---|---|---|
| `@future-standard-ui/<name>` | The React component. Its stylesheet comes with it | Yes |
| `@future-standard-ui/<name>/core` | The same component with no framework | No |
| `@future-standard-ui/<name>/styles.css` | The stylesheet, for a page with no bundler | No |

Shared by every component: `@future-standard-ui/view` (the description format, its JSX, the two
renderers) and `@future-standard-ui/theme` (the tokens, as CSS custom properties).

The table is the exception today: it is four packages (`table-core`, `table-cells`, `table-dom`,
`table`). Whether it becomes one is open (section 6).

**Rules that keep this true** (enforced by `pnpm run check` where a tool can):

- Framework-free code imports no React, and no CSS from JavaScript.
- A file whose JSX is a description says so on its first line.
- What becomes a setting and what becomes a component: the same element with optional content is
  a setting (an icon, loading); a different structure or behaviour is its own component. No
  component that only wraps another to switch one thing on.
- Styles: CSS modules in `@layer component`, state as `data-*` attributes, an un-hashed
  `data-ui="<part>"` on every part for a product to override in `@layer overrides`.
- Arrow functions, single quotes, the rest of `biome.json`.

The full list, for anyone changing the code, is [`CLAUDE.md`](../CLAUDE.md).

## 4. How it is documented

**Storybook is the documentation hub** (`pnpm storybook`). Every component gets the same page,
generated: what it is, installation, import, props, examples with their code. A switch at the
top makes the page speak React or no framework: the imports, the code under each example and the
renderer that draws the examples all follow it.

Nobody writes that page. A component's stories file lists its examples as settings, and the page,
the props table (from the TypeScript types and their comments) and the code (from the settings)
are produced from it. So documentation cannot drift from the component.

Longer writing (a guide, a schema reference) is markdown in `docs/`, shown in Storybook under
Guides. The same file reads on GitHub, in Storybook, and to an agent.

Detail: [Storybook: how it is put together](./storybook.md).

## 5. How it is tested

| What | Where |
|---|---|
| What a component draws in every state, and what pressing or clicking it does | **Its stories.** Each is drawn with React and with no framework, in a real browser. The two must match each other, and must match the story's recorded file |
| What belongs to one form only: React's `ref`, hooks and React nodes as content; a plain page's `update`, `destroy` and updating in place | The package's own tests |
| Logic with nothing to draw: state, sorting, validation, formatters, the renderers | The package's own tests |
| That a page with no React, and no build step, works at all | `apps/plain` (`pnpm build && pnpm plain`) |

The recorded files (`packages/<name>/baselines/`) are how a change over time is noticed: a
component cannot start drawing something different without a file changing, and a file changes
only on purpose (`pnpm test:stories -u`), with the diff reviewed like code.

```bash
pnpm run check          # lint, format, the kit's own rules
pnpm run typecheck
pnpm run test           # each package's own tests
pnpm test:stories       # every story, both forms, against the recorded files
```

Detail: [Storybook: how it is put together](./storybook.md), sections 5 and 6.

## 6. Decided, and still open

| | Status | Who decides | Where |
|---|---|---|---|
| Framework-free source with two renderers, or a React-only kit | **Open.** Built and proven for the button and the table; not adopted | Tech lead | [Architecture options](./diagrams/table-architecture-options.pdf) |
| One `Button` with optional icon and loading, in place of three components | Decided, 2026-12-11 | Design lead | [Button](./components/button/README.md) |
| Storybook as the documentation hub, one generated page per component, for both forms | Decided, 2026-12-11 | Design lead | [Storybook plan](./plans/storybook.md), D1 to D4 |
| Tests of what a component draws live in stories, with a recorded file per story | Decided, 2026-12-11 | Design lead | [Storybook plan](./plans/storybook.md), D6 and D7 |
| Where the longer documents live and show | To review | Design lead | [Storybook plan](./plans/storybook.md), section 7 |
| The table as one package, like the button | To review; leaning to one | Design lead, tech lead | [Storybook plan](./plans/storybook.md), section 7 |
| Button colours that fail the contrast check | Open | Design | [Storybook plan](./plans/storybook.md), section 5 |
| Agent-facing documentation beyond `llms.txt` (per-component files, a registry, MCP) | Not started | | Foundations, Stage 2 |

## 7. Making a change

For an engineer or an agent, the same steps:

1. Read [`CLAUDE.md`](../CLAUDE.md), then the [playbook](./playbooks/building-a-component.md)
   for a new component, or [the Storybook reference](./storybook.md) for stories.
2. Change the description (`describe.tsx`), not the React component. The React component rarely
   changes.
3. Add or change a story for what you changed. `pnpm storybook` shows it in both forms.
4. Run the four commands above. If a recorded file changed, look at the diff: it is exactly what
   users of the kit will get that they did not get before.
5. Write the decision down where it belongs: a rule in `CLAUDE.md`, a reason in the plan, a
   lesson in the playbook's log.
