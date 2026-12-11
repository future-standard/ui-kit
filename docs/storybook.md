# Storybook — how it is put together

Storybook is two things for this kit:

- **The documentation hub.** One page per component, in one fixed format, readable for React or
  for no framework.
- **Where what a component draws is tested.** Every story is drawn with React and with no
  framework, the two are compared, and what was drawn is compared with a recorded file.

A stories file holds only a component's settings. Everything else (the page, the code under each
example, drawing both forms, the comparisons) is done once for the whole kit in `.storybook/`.

This page is the reference for writing stories and for changing that shared setup. The
requirements it answers, the decisions and their reasons are in
[the Storybook plan](./plans/storybook.md).

```bash
pnpm storybook          # read and try, on http://localhost:6006
pnpm test:stories       # every story as a test, in Chromium
pnpm test:stories -u    # record what the stories draw again, on purpose
pnpm typecheck:stories  # type-check the stories and the shared setup
```

Stories are read from the packages' source: edit a file and the page updates, with no build.

---

## 1. What the sidebar holds

```
Components
  Button         Docs · Default · With an icon · Loading
  Table          Docs · Default · Columns · Rows · States · Responsive
  Table cells    Docs · Default
Blocks           (composed patterns; none yet)
Guides           Table · Table schema · Table cells · Table DOM contract
```

Under a component:

| Entry | What it is |
|---|---|
| **Docs** | The generated page (section 4) |
| **Default** | The component as it comes, with a control for every setting |
| **One story per feature** | Only for something that changes what the component is made of: an icon or loading on the button; columns, rows, states, responsive on the table |

What is **not** listed: a story that only shows the values of one setting (every design, every
size). A control on `Default` already covers it, and the Docs page shows it. Stories kept for the
tests are hidden too; the sidebar's filter (the funnel icon, `test-only`) shows them when you
want to watch one run.

Titles start with `Components/` or `Blocks/`. Guides are markdown files from `docs/` (section 8).

## 2. A stories file

It sits beside the component and says three things:

1. **The React component**, as in any Storybook.
2. **The same component with no framework** (`parameters.plain`). Written once per component.
3. **Its stories.** A story is its settings (`args`), nothing more.

```tsx
const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
  parameters: {
    plain: {
      name: 'describeButton',
      describe: describeButton,
      from: ({ children, ...props }) => [props, children], // settings → its two arguments
    },
  },
});

export const Default = meta.story({});
export const Designs = meta.story({
  tags: ['!dev'],
  parameters: { each: [{ design: 'primary' }, { design: 'secondary' }, { design: 'warning' }] },
});
```

`packages/button/src/Button.stories.tsx` is the smallest complete file;
`packages/table/src/Table.stories.tsx` is the largest.

### The two shapes of component

| | No state of its own | Keeps state |
|---|---|---|
| Example | Button | Table |
| With no framework it is | *described*: a function from options to a description, drawn with `createRoot(element).render(…)` | *mounted*: a function that draws into an element and keeps it up to date |
| `parameters.plain` | `{ name, describe, from }` | `{ name, mount }`, where `mount(element, props)` returns `{ update, destroy }` |
| Code shown | `createRoot(element).render(describeButton({ … }, 'Save'));` | `mountTable(element, { schema, data });` |

### Kinds of story, and their tags

| Kind | Tags | Sidebar | Docs page | Tested |
|---|---|---|---|---|
| `Default`, and a story for a feature | none | Yes | Yes | Yes |
| An example of one setting's values (Designs, Sizes) | `!dev` | No | Yes | Yes |
| A behaviour or a scripted scenario, kept for the tests | `test-only` | Behind the filter | No | Yes |
| The component used with others | `composition` | Yes | Under "Used together" | Yes |

Write **one example per thing that varies**, not one per value. A page with one entry per value
reads as overload, and most of the entries differ only in colour.

### Parameters

| Parameter | Set on | What it does |
|---|---|---|
| `plain` | the component | The component with no framework (above) |
| `each` | a story | A list of settings, each laid over the story's own: the story draws one component per entry. Centred components sit in a row; full-width ones one under the other |
| `widths` | a story | The same story in a box of each width, for a component that responds to the width of what it is in (the table uses container queries) |
| `toProps` | the component | For controls that are not props. The table's feature switches are entries of its schema; `toProps` turns a story's settings into props. Both forms and the code are made from the result |
| `snippet` | either | How to write what cannot be printed from its value: `named` (values that have a name in the reader's code, such as `{ devices }`), `react` and `plain` (source text by prop name), `code` (the whole snippet, hand-written) |
| `kit` | the component | What the docs page cannot work out: `install` and `imports` for a component that is not one package; `styles`; `switches` (controls that are not props); `guides` (links to longer documents) |
| `covers` | a story | One line saying what the story pins down. It heads the recorded file |
| `report` | the component | How each callback is written in a recording, by prop name |
| `layout` | the component | `centered` by default; `padded` for a component that fills the width |

## 3. Both forms, from one story

`drawForms` (`.storybook/renderers.tsx`) draws the form chosen on the toolbar: React, no
framework, or both side by side. A reader sees one component; the tests ask for both.

A React node cannot be drawn on a plain page, so a story's settings use what both forms accept:
text, or a description built with `h()`. Where the code under an example should show something
else (a JSX icon), `snippet` says how to write it.

A component that is React only so far has no `parameters.plain`. It is drawn and recorded by
React alone, which is how an existing component is recorded before it is converted (section 7).

## 4. The docs page

`DocsPage.tsx` is the one page every component gets:

1. Title and description, from the component's comment
2. The **React / No framework** switch: the imports, the code and the renderer follow it
3. The first story, with its controls where they are switches
4. Installation
5. Import
6. Props, from the component's TypeScript types and comments
7. Examples: every story that is not `test-only`, each with its code
8. Used together: stories tagged `composition`
9. Guides: links to the longer documents

Nothing on it is written per component. A package named `packages/button` installs as
`@future-standard-ui/button`, with its framework-free form at `…/button/core`; a component that
does not follow that (the table is several packages) says so in `kit`.

**The code under an example** (`snippets.ts`) is written from the story's settings, for the form
being shown, so it cannot drift from what is drawn. Changing a control changes the code. A long
value, such as a table's schema, is written once above the component as a constant.

## 5. What is checked, and recorded

After every story (`checkStory` in `.storybook/recording.ts`):

1. **React against no framework.** The two forms must have drawn the same markup. If they did
   not, the story fails with the lines that differ.
2. **Now against before.** What was drawn must equal the story's recorded file. If it does not,
   the story fails with the lines that differ.
3. **Accessibility.** Reported in Storybook's panel. It does not fail a story yet: the theme's
   button colours fail the contrast check (see the plan).

### Recorded files

One text file per story: `packages/<name>/baselines/<story id>.txt`. The story id is the last
part of its Storybook address, so `components-table--sorting.txt` is
`http://localhost:6006/?path=/story/components-table--sorting`.

```
# sorting
# Header groups, alignment, … and uncontrolled client sorting      ← parameters.covers

## initial
<div class="root" data-ui="table" …>                                ← the markup, a line per element
  …

## sort by device, ascending                                         ← a scripted step
! sorting [{"id":"name","desc":false}]                               ← a callback it fired
@@ line 23
- <th aria-sort="none" …>                                            ← the lines it changed
+ <th aria-sort="ascending" …>
```

- A new story's file is written the first time the story runs. Commit it with the story.
- A changed file is a change to what users of the kit get. Record again on purpose
  (`pnpm test:stories -u`) and review the diff like code.
- In CI nothing is written: a missing or different file fails the story.
- When a story is removed or renamed, delete its old file. Nothing does that for you.
- Generated class names are normalised (`_row_14cnb_197` becomes `row`), and so is the order of
  attributes, so the files do not change with the build.

### Scripted steps

A story that clicks through a sequence says so with `steps`:

```ts
export const Sorting = meta.story({
  tags: ['test-only'],
  args: { schema, data: devices, clientSorting: true },
  parameters: { covers: 'Uncontrolled client sorting' },
  play: steps([
    { label: 'sort by device, ascending', click: '[data-ui="table-sort-button"]' },
    { label: 'rows arrive', update: { data: moreDevices } },
  ]),
});
```

- `click` presses the `nth` (default first) element matching a selector.
- `update` pushes new settings, as a screen would after a fetch or a state change.
- Each form is driven on its own, so the recording says what that form did.
- Callbacks are the `fn()` values in the story's `args`.

A hand-written `play` function works as in any Storybook. `canvas` holds both forms in a test
run, so press every match (`canvas.getAllByRole('button')`), and use
`updateStory(context.id, { … })` to push settings to both.

## 6. What is tested where

| What | Where | Why |
|---|---|---|
| What a component draws, in every state; what a press or a click does; which callbacks fire | **Stories** | Both forms are checked at once, in a real browser, and the result is recorded |
| One form's own API: React's `ref`, native props, React nodes as content, hooks, state held in React; a plain page's `update` and `destroy`, DOM nodes as content, updating in place and keeping focus | **The package's own tests** (`*.test.ts(x)`) | A story is drawn in both forms, so it cannot say something that is true of only one |
| Logic with nothing to draw: state, sorting, the row model, schema validation, formatters, the two renderers themselves | **The package's own tests** | No browser needed; fast |
| That a page with no React works at all | **`apps/plain`** (`pnpm build && pnpm plain`) | Storybook itself runs on React, so it cannot show this |

`pnpm test` runs the packages' tests and `pnpm test:stories` runs the stories. CI runs both.

Still to move: `packages/table-cells/src/cells.test.tsx` checks the cells through the React table
with data of its own. What it checks of drawn output belongs in the cells' stories.

## 7. Adding a component, or converting one

**New component.** Follow [the playbook](./playbooks/building-a-component.md). For Storybook:
write `Default`, then one example per thing that varies, then the behaviours as `test-only`
stories. Run `pnpm test:stories`, read the recorded files it wrote, and commit them.

**An existing React component, not yet framework-free.** Record before you convert:

1. Write its stories with no `parameters.plain`. Run `pnpm test:stories` and commit the recorded
   files. They are what the React component draws today.
2. Write the description and the React component over it, and add `parameters.plain`.
3. Run the stories again, without `-u`. The conversion is right when both forms reproduce the
   recorded files unchanged.

## 8. Guides: markdown shown as pages

Longer writing (a guide, a schema reference) stays markdown in `docs/`. The same file reads on
GitHub, to an agent, and in Storybook, so nothing is written twice.

To show a document, add a few lines of MDX to `.storybook/guides/`:

```mdx
import { Meta } from '@storybook/addon-docs/blocks';
import text from '../../docs/components/table/schema.md?raw';
import { RepoDoc } from './RepoDoc';

<Meta title='Guides/Table schema' />

<RepoDoc path='docs/components/table/schema.md'>{text}</RepoDoc>
```

Then add it to `PAGES` in `RepoDoc.tsx`, so links between documents go to the page, and to the
order in `.storybook/main.ts`. A link to a document that has no page is shown as its path.

## 9. The shared setup

| File in `.storybook/` | Does |
|---|---|
| `main.ts` | Where stories are found, source aliases for the kit's packages, the sidebar's order, the `test-only` tag, telemetry off |
| `preview.tsx` | Applies the rest to every story: the docs page, the code, `drawForms`, `checkStory`; the React / No framework and theme toolbar |
| `renderers.tsx` | `drawForms`: draws a story with React, with no framework, or both |
| `recording.ts` | Records what a story drew, `steps`, `updateStory`, and `checkStory` |
| `snippets.ts` | The code under each example |
| `DocsPage.tsx` | The page every component gets |
| `guides/` | Markdown documents shown as pages |
| `baselines.vitest.ts` | Lets a test run read and write the recorded files |

`vitest.config.ts` at the root runs the stories in Chromium with both forms drawn.

## 10. Rules

- A stories file gives the React component, `parameters.plain`, and stories. No rendering code,
  no test harness.
- One example per thing that varies. One sidebar story per feature that changes what the
  component is made of.
- Settings use content both forms accept: text or a description.
- What a component draws is tested by a story. A package test is for one form's own API, or for
  logic.
- A recorded file changes only on purpose, and the diff is reviewed.
- Nothing is sent to an outside service. Storybook's usage reporting is off in `main.ts`, and
  examples use no network (pictures are inline).
- Storybook does not ship to products. It is development tooling only.

## 11. Limits

- Storybook runs on React. It shows that the framework-free form draws the same thing; it does
  not show a page with no React. `apps/plain` does.
- Checked in Chromium only.
- The recorded files are markup, not pixels. A change that is only CSS is not noticed.
- Writing recorded files from the browser is switched on in `vitest.config.ts` for a run on your
  own machine and off in CI. Storybook's test plugin has it off unless asked.
