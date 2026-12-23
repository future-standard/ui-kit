# Storybook — how it is put together

Storybook is two things for this kit:

- **The documentation hub.** One page per component, in one fixed format.
- **Where what a component draws is tested.** Every story is drawn in a real browser and what it
  drew is compared with a recorded file.

A stories file holds only a component's settings. Everything else (the page, the code under each
example, the recording and the check) is done once for the whole kit in `.storybook/`.

This page is the reference for writing stories and for changing that shared setup. The
requirements it answers and the decisions behind it are in
[the Storybook plan](./plans/storybook.md).

It describes the branch `feature/react-first`, where the kit is React only. The recorded files
are also the contract for the vanilla kit that is ported from it
([the plan](./plans/react-first-with-ported-vanilla.md)): the same stories and the same files
are meant to be run there unchanged.

```bash
pnpm storybook          # read and try, on http://localhost:6006
pnpm test:stories       # every story as a test, in Chromium
pnpm test:stories -u    # record what the stories draw again, on purpose
pnpm typecheck:stories  # type-check the stories and the shared setup
```

Stories are read from the packages' source: edit a file and the page updates, with no build.
The stories run in Chromium; install it once with `pnpm exec playwright install chromium`.

---

## 1. What the sidebar holds

```
Components
  Button         Docs · Default · With an icon · Loading
  Table          Docs · Default · Pinned columns · Expandable rows · Sticky header · States ·
                 Responsive · Sorted by a server
    Cells        Docs · Default
    Parts        Docs · Default
Blocks           (composed patterns; none yet)
Guides           Table · Table schema · Table schema quickstart · Table cells ·
                 Table DOM contract · Tables in Figma
```

Under a component:

| Entry | What it is |
|---|---|
| **Docs** | The generated page (section 4) |
| **Default** | The component as it comes, with a control for every setting |
| **One story per feature** | Only for something that changes what the component is made of, and named for it: an icon or loading on the button; pinned columns, expandable rows, a sticky header, states, responsive, sorting by a server on the table. Not named for an area of the component ("Columns", "Rows") |

What is **not** listed: a story that only shows the values of one setting (every design, every
size), or a feature that a switch on `Default` already shows (the table's selection and
grouping). A control on `Default` covers it, and the Docs page shows it. Stories kept for the
tests are hidden too; the sidebar's filter (the funnel icon, `test-only`) shows them when you
want to watch one run.

Titles start with `Components/` or `Blocks/`. A page that belongs to a component sits under it:
the table's cells and parts are `Components/Table/Cells` and `Components/Table/Parts`, and their
docs pages are headed "Table cells" and "Table parts". Guides are markdown files from `docs/`
(section 8).

## 2. A stories file

It sits beside the component and says two things: **the component**, and **its stories**. A
story is its settings (`args`), nothing more.

```tsx
const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
});

export const Default = meta.story({});
export const Designs = meta.story({
  tags: ['!dev'],
  parameters: { each: [{ design: 'primary' }, { design: 'secondary' }, { design: 'warning' }] },
});
```

`packages/button/src/Button.stories.tsx` is the smallest complete file;
`packages/table/src/Table.stories.tsx` is the largest.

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
| `respond` | a story | What the screen around the component does when the component reports something: plain functions by callback name. Storybook plays the screen, so no back end has to run (section 5) |
| `each` | a story | A list of settings, each laid over the story's own: the story draws one component per entry. Centred components sit in a row; full-width ones one under the other |
| `widths` | a story | Draws the story in a box that can be made narrower and wider, for a component that responds to the width of what it is in (the table uses container queries). The box's edge is dragged, or moved with the arrow keys; above it is a button for each width listed, one for full width, and the width the box has now. The box is Storybook's and is not recorded: the markup is the same at every width |
| `toProps` | the component | For controls that are not props. The table's feature switches are entries of its schema; `toProps` turns a story's settings into props. What is drawn and the code are both made from the result |
| `snippet` | either | How to write what cannot be printed from its value: `named` (values that have a name in the reader's code, such as `{ devices }`), `props` (source text by prop name, such as `{ icon: '<DownloadIcon />' }`), `code` (the whole snippet, hand-written) |
| `kit` | the component | What the docs page cannot work out: `imports` when they are more than the component from its package; `switches` (controls that are not props); `guides` (links to longer documents); `example` for a page about an example and not one component (the table's parts): its code is shown under it and there is no Props section |
| `covers` | a story | One line saying what the story pins down. It heads the recorded file |
| `report` | the component | How each callback is written in a recording, by prop name |
| `layout` | the component | `centered` by default. `fullscreen` for a component drawn on the page itself, which reaches the edges of its story (an open table); one with a box of its own (a boxed table) still gets a margin. `padded` for a component that fills the width with a margin |
| `page` | a story | `{ topBar: '48px' }` puts a bar of that height across the top of the story's page, for a component that has to stick under one. The bar is Storybook's and is not recorded |
| `docs.story` | a story | Storybook's own: `{ inline: false, height: '420px' }` gives an example a window of its own on the Docs page, for one that has to scroll the page (a sticky header) |

## 3. What a story may contain

**Settings and scripted steps only.** No hooks, no `render` function with state, nothing that
needs React to run.

The reason is the vanilla kit. Its stories are meant to be these same files, compiled there with
its own JSX. A JSX icon in a story's `args` (`icon: <DownloadIcon />`) is fine: it is only
markup. A story that calls `useState` could not be shared.

A controlled example (state held by the screen) is not written as a component with a hook.
The story says what the screen does, as plain functions (`parameters.respond`, section 5), and
Storybook plays the screen.

An example that needs code of its own is the one exception to "only settings", and the code is
not in the stories file: it is a small component in the package's `src/examples/` folder
(`packages/table/src/examples/SiteSections.tsx` composes the table's parts by hand). Its story
is still only settings, and the code shown under it is that file (`snippet.code`, imported with
`?raw`). The vanilla kit ports such a file like a component.

## 4. The docs page

`DocsPage.tsx` is the one page every component gets:

1. Title and description, from the component's comment
2. The first story, with its controls where they are switches
3. Installation
4. Import
5. Props, from the component's TypeScript types and comments
6. Examples: every story that is not `test-only`, each with its code
7. Used together: stories tagged `composition`
8. Guides: links to the longer documents

Nothing on it is written per component. A component in `packages/button` is installed and
imported as `@future-standard-ui/button`.

**Light and dark.** A docs page follows the theme chosen in the toolbar, like a story
(`DocsContainer.tsx`). An example in a window of its own on the page takes the page's theme
(`theme.ts`).

**The code under an example** (`snippets.ts`) is written from the story's settings, so it cannot
drift from what is drawn. Changing a control changes the code. A long value, such as a table's
schema, is written once above the component as a constant.

## 5. What is checked, and recorded

After every story (`checkStory` in `.storybook/recording.ts`):

1. **Now against before.** What was drawn must equal the story's recorded file. If it does not,
   the story fails with the lines that differ.
2. **Accessibility.** Reported in Storybook's panel. It does not fail a story yet: the theme's
   button colours fail the contrast check (see the Storybook plan).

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
- A changed file is a change to what users of the kit get, and to what the vanilla kit has to
  reproduce. Record again on purpose (`pnpm test:stories -u`) and review the diff like code.
- In CI nothing is written: a missing or different file fails the story.
- When a story is removed or renamed, delete its old file. Nothing does that for you.
- Generated class names are normalised (`_row_14cnb_197` becomes `row`), and so is the order of
  attributes, so the files do not change with the build or with what drew the markup.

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
- `wait: 'response'` lets the story's `respond` functions finish (below).
- Callbacks are the `fn()` values in the story's `args`.

### A back end, with none running

A component in this kit never talks to a server. The table reports "sort by this column" and
draws the rows it is given; asking a server is the screen's job. So to show a table sorted by a
server, Storybook only has to play the screen, and a story says how with `parameters.respond`:

```ts
const sortOnServer: Respond<Props> = {
  onSortingChange: async ({ update, delay }, sorting) => {
    update({ state: { sorting }, status: 'loading' });   // the screen keeps the sort, and waits
    await delay(600);
    update({ data: sortRows(devices, sorting, valueOf), status: 'idle' });   // the answer
  },
};

export const ServerSorting = meta.story({
  args: { schema, data: devices, state: { sorting: [] } },
  parameters: { respond: sortOnServer },
});
```

- Each entry is named after a callback. When the component calls it, the story's own `fn()`
  still hears the call (so it is logged and recorded), then the function runs.
- The function is handed `update` (new settings, laid over the story's), `settings` (as they
  stand) and `delay` (a wait).
- In Storybook the wait is real: click a header and the table shows as loading, then the rows
  arrive. In a scripted story, `wait: 'response'` ends the waits at once, so the recording has
  exactly two parts: what the click changed and reported, then what the answer changed.
- These are plain functions with no hooks, so the stories file can still be shared with the
  vanilla kit.

A screen in a product that does its own requests is a different thing: its Storybook would
answer the requests (a mock of the network). The kit needs none of that.

A hand-written `play` function works as in any Storybook, but cannot be shared with the vanilla
kit if it uses anything React-specific. Prefer `steps`.

## 6. What is tested where

| What | Where | Why |
|---|---|---|
| What a component draws, in every state; what a press or a click does; which callbacks fire | **Stories** | A real browser, a recorded result, and the same check for the vanilla kit |
| What a recording of markup cannot show: a `ref`, the state a hook holds, React nodes as content, the event a handler receives | **The package's own tests** (`*.test.tsx`) | They are about React, not about what is drawn |
| Rules and calculations: the next sort, selection, the row model, schema validation, formatters | **The package's own tests**, beside them in `src/core/` | No browser needed; they are copied to the vanilla kit with the functions |

`pnpm test` runs the packages' tests and `pnpm test:stories` runs the stories. CI runs both.

## 7. Adding a component

Follow [the playbook](./playbooks/building-a-component.md). For Storybook: write `Default`, then
one example per thing that varies, then the behaviours as `test-only` stories. Run
`pnpm test:stories`, read the recorded files it wrote, and commit them.

Before changing how an existing component is built (a rewrite, a restructure), make sure its
stories cover it, then change it. The change is right when every recorded file is reproduced
without re-recording. This is how the kit was moved from two renderers back to plain React: 36
recorded files, none changed.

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
| `preview.tsx` | Applies the rest to every story: the docs page, the code, `drawStory`, `checkStory`; the theme toolbar |
| `drawStory.tsx` | Draws a story: once, or once per entry of `each`; in a box that can be resized for a story with `widths`. Plays the screen for a story with `respond` |
| `recording.ts` | Records what a story drew, `steps`, and `checkStory`. Shared, unchanged, with the vanilla kit |
| `settle.ts` | Waits for React to draw after a step. The vanilla kit has its own |
| `serialize.ts` | Turns markup into the stable text the recorded files are made of. Shared with the vanilla kit |
| `snippets.ts` | The code under each example |
| `DocsPage.tsx` | The page every component gets |
| `DocsContainer.tsx`, `theme.ts` | Docs pages follow the toolbar's light or dark theme, and so does an example in a window of its own |
| `guides/` | Markdown documents shown as pages |
| `baselines.vitest.ts` | Lets a test run read and write the recorded files |
| `product.css` | A stand-in for a product's stylesheet, for the Button and Table pages' examples of a product's override |
| `raw.d.ts` | Lets a stories file import an example's source as text |

`vitest.config.ts` at the root runs the stories in Chromium.

## 10. Rules

- A stories file gives the component and its stories. No rendering code, no test harness.
- A story holds settings and scripted steps only. What the screen does is `respond`; an example
  with code of its own is a file in `src/examples/`.
- Storybook is the only place examples live. There is no separate example app, and the published
  page is this Storybook (`pnpm build-storybook`).
- One example per thing that varies. One sidebar story per feature that changes what the
  component is made of, named for that feature.
- What a component draws is tested by a story. A package test is for React's own behaviour, or
  for logic.
- A recorded file changes only on purpose, and the diff is reviewed.
- Nothing is sent to an outside service. Storybook's usage reporting is off in `main.ts`, and
  examples use no network (pictures are inline).
- Storybook does not ship to products. It is development tooling only.

## 11. Limits

- Checked in Chromium only.
- The recorded files are markup, not pixels. A change that is only CSS is not noticed.
- What no story covers is not checked here, and so cannot be relied on in the vanilla kit:
  keyboard handling, where focus goes, timing.
- Writing recorded files from the browser is switched on in `vitest.config.ts` for a run on your
  own machine and off in CI. Storybook's test plugin has it off unless asked.
