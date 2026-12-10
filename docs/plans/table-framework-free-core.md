# Table — Framework-Free Core Plan

Status: **Phases 0–2 complete; review fixes and the open default applied (2026-12-10) — at the review stop** · Branch: `feature/table-framework-free-core` (off `feature/table`) ·
Follows the [Table plan](./table.md) · Picture of the starting point:
[core vs React diagram](../diagrams/table-core-vs-react.pdf)

Some future projects will have to cut open-source dependencies such as React to reduce exploit
surface, and the kit has to be usable in them. Today the table's logic and styling already run
without React, but the renderer, the cells and the theme do not. This plan turns the table into
**one framework-free source drawn by two thin renderers** (React and plain DOM), with tests that
prove they match. React users should see no API change.

A **description** in this document is plain data saying which element to draw: its tag, attributes,
handlers and children.

---

## 1. Decisions (locked 2026-12-09)

| # | Decision | Choice | Why |
|---|---|---|---|
| 1 | Source of truth | **The framework-free code is the source.** Renderers are thin. No second hand-written kit, no agent-ported kit. | The no-React requirement is real. Carbon and Fluent show that a second implementation lags the first even at IBM and Microsoft scale. |
| 2 | React's role | **React draws.** The core works out what to show; React turns it into elements. React does not host a vanilla-rendered table. | AG Grid hosted a vanilla grid in React until 2021 and replaced it: "because the grid wasn't really React, it didn't really behave like React". Projects need their own React content in cells and drawers. |
| 3 | What the core hands out | **Descriptions**: element, attributes, handlers and children as plain data. The core describes; it never calls into a renderer to change the page. | Zag returns attributes and event handlers together from framework-free code. MDC Web's command-style adapters had to be re-implemented per framework and the project is archived. |
| 4 | State | **Fresh snapshots.** React never holds one long-lived object whose contents change. | TanStack Table v9 rebuilt its state for exactly this. Verified here on 2026-12-09: memoised table parts keep the old row order after a sort. |
| 5 | React API | **Frozen.** `DataTable`, `Table.*`, `useTable`, `createTableCells` and their props keep working. | The six example pages become the regression check, and adopters are not asked to migrate twice. |
| 6 | Styling | **CSS modules stay**, with the class names they generate today. The built CSS additionally becomes loadable on its own, and the core's JavaScript stops force-loading it. | Leonard's preference (2026-12-09). The only thing a no-React project lacks is a way to get the stylesheet without a bundler. Readable class names matter only for hand-written HTML and are deferred to the simple-component decision. |
| 7 | Dependencies | **Still zero runtime dependencies.** Zag, TanStack and AG Grid are references, not dependencies. We write the small DOM updater ourselves. | Table plan decision 1; the driver is fewer dependencies, not more. |
| 8 | Tests | **Baseline first, then one scenario suite run against every renderer.** | Refactoring three packages needs a net. Zag runs the same behaviour tests per framework. |
| 9 | Packages | `table-core` (pure logic and descriptions) · `table-cells` (framework-free cell descriptions) · `table-dom` (new, plain-DOM renderer) · `table` (React renderer) · theme tokens pure CSS, hook moved out. | Names say what needs React. React users keep their imports. |
| 10 | Review | **First stop when a component slice exists**: the framework-free code, the React wrapper, and a React example using it. | Leonard wants to read the three side by side before the pattern spreads. |
| 11 | Commits | One commit per phase on this branch. Nothing is pushed until asked. | Agreed 2026-12-09. |

---

## 2. What the research told us

**Our code (2026-12-09)**

- Six gaps in using the table without React, numbered on the diagram: the no-React renderer is a
  proof in the dev app; cells are React-only; formatters are pure but packaged with React (and
  copied into `scripts/figma/generate-table.mjs`); the stylesheet needs a bundler; the theme package
  imports React for one hook; no other component has a framework-free layer.
- The 16 cells hold no state and use no hooks. Each is a function from a value and options to a
  small piece of markup; three places report an action.
- Both renderers re-implement the same helpers (group-header visibility, utility-column offsets,
  colspan maths, default labels, the chevron) because the core hands out attributes but not
  handlers or structure.
- The `table` instance keeps one identity while its contents change. A throwaway test showed a
  memoised subtree staying in the old order after a sort.

**Other libraries** (sources at the end)

| Approach | Who | Outcome |
|---|---|---|
| Framework-free logic core, framework draws | Zag.js + Ark UI, TanStack Table, Floating UI | Active and growing |
| Vanilla core draws, React hosts it | AG Grid until 2021–22 | Replaced by a native React renderer over shared logic |
| Core commands the page through per-framework adapters | MDC Web | Archived January 2025 |
| Web components as the source, wrappers generated | Stencil, Shoelace, Material Web, Carbon, Fluent | Works; several are in maintenance or still chasing parity |
| Two implementations sharing tokens | Carbon, Fluent | Parity is ongoing work |

**Design consequences**

1. The core returns attributes *and* handlers for every part, so no renderer wires a click itself.
2. State reaches React as snapshots with a new identity on every change.
3. Cells are written once as descriptions. A renderer needs one small interpreter, not sixteen cells.
4. Markup is described once. Whether that covers the whole table or only cells is the open question
   the Phase 2 slice answers.
5. The stylesheet and the tokens must load with no React and no bundler.
6. Parity is asserted by tests that run the same scenarios through each renderer.

---

## 3. Architecture

### Packages

```
packages/
  table-core/    pure TypeScript: schema, state, row model, DOM contract, descriptions of every
                 part, formatters. No CSS import, no page access. Ships the stylesheet as a file.
  table-cells/   the 16 standard cells as framework-free descriptions
  table-dom/     plain-DOM renderer: mountTable(container, options), in-place updates
  table/         React renderer: DataTable, Table.*, useTable (public API unchanged)
  table-testkit/ private: shared scenarios, DOM serialiser, baselines
  theme/         tokens as pure CSS plus a plain theme-switch function
```

### Descriptions (first draft, settled in Phase 2)

```ts
type ViewElement = {
  tag: string;
  key?: string;
  attrs?: Record<string, string | undefined>;   // class, data-*, aria-*, role, href, …
  props?: { checked?: boolean; indeterminate?: boolean; disabled?: boolean; colSpan?: number };
  style?: Record<string, string | undefined>;   // CSS and custom properties
  on?: { click?: ViewHandler; change?: ViewHandler };
  children?: ViewChild[];
};
type ViewChild = ViewElement | string | number | null | undefined | false | ViewForeign;
type ViewForeign = { foreign: unknown };        // a React node or a DOM node, passed through
```

- Attribute names are HTML names. The React interpreter translates the few that differ.
- `ViewForeign` is the escape hatch that keeps React content (custom cells, drawer content) working
  in the React renderer, and DOM nodes working in the DOM renderer.
- The generic pieces (types, DOM updater, React interpreter) live inside the table packages until a
  second component needs them, then move to their own package.

### State

`table-core` keeps its slices and single write path. It adds a version that changes on every state
or option change. `useTable` returns a view whose identity follows that version, so memoised
components and the React Compiler see changes.

### Renderers

- **DOM**: `describe → patch`. A small keyed updater applies a description to existing elements, so
  focus, scroll position and input state survive an update. Written once, reused by every component.
- **React**: an interpreter turns a description into elements. The `Table.*` primitives are shells
  over the description of their part and still accept children and native props.

### Styles and theme

- CSS modules as today. `table-core` and `table-cells` export their built CSS file
  (`./styles.css`). The React package imports it, so React users still get styles automatically.
  The class map stays exported for renderers.
- `theme` exports its tokens as CSS with no React import. Theme switching becomes a plain function;
  the React hook wraps it from a React-only entry.

---

## 4. Phases

Each phase ends with `pnpm check`, `typecheck`, `test` and `build` green, a look at the dev app,
and one commit.

### Phase 0 — Housekeeping
- [x] Commit the pending Figma-track work and the diagram on `feature/table`.
- [x] Branch `feature/table-framework-free-core`.
- [x] This plan committed first.

### Phase 1 — Safety net ✅ 2026-12-09
- [x] `table-testkit` (private): 12 renderer-neutral scenarios (schema, data, options, scripted
      interactions) covering sorting, selection, expansion, grouping, pins, layouts, status,
      stacked, row hints, labels, custom cells and every standard cell type.
- [x] DOM serialiser that normalises generated class names, attribute and style order, text runs
      and input state; a line diff; a React adapter.
- [x] Baselines recorded from today's React output (`packages/table-testkit/baselines/*.txt`,
      1,761 lines): the full markup once, then per interaction the callbacks fired and the lines
      that changed.
- [x] `useTable.test.tsx` records the memoisation catch as an expected failure until Phase 4.
- Exit met: any change to rendered markup or behaviour shows up as a baseline diff. Re-record on
  purpose with `pnpm --filter @future-standard-ui/table-testkit exec vitest run -u` and review the diff.
- Noted while recording: a switch cell snaps back when the screen does not update the data. That is
  the controlled behaviour the DOM renderer has to reproduce.

### Phase 2 — Component slice ✅ 2026-12-09 (awaiting review)
- [x] Description format and `h()` helper: `packages/table-core/src/view.ts`.
- [x] The whole table as a description, with handlers: `packages/table-core/src/describe.ts`
      (`describeTable` plus one function per part). `text` and `composite` cells moved to the core.
- [x] Plain-DOM renderer, new package `table-dom`: a generic in-place updater (`patch.ts`, keyed
      moves, focus kept, inputs controlled) and `mountTable`. 14 unit tests.
- [x] React interpreter: `packages/table/src/renderView.tsx` (generic, about 110 lines). 5 unit tests.
- [x] `status`, `timestamp` and `actions` written once as descriptions
      (`packages/table-cells/src/cells/`); `createTableCells` hands them to React unchanged.
- [x] `Table.HeaderCell` is now a shell over `describeHeaderCell`. The other React primitives are
      still hand-written and move in Phase 7.
- [x] Dev app `#/table-vanilla` runs on the packages; the in-app proof renderer is deleted.

**Evidence for the open decision (descriptions for the whole table, or cells only):**

- The plain-DOM renderer draws the whole table from `describeTable` and matches **11 of the 12
  baselines recorded from React**, markup and callbacks, before and after every scripted
  interaction. The twelfth (`cells-gallery`) needs the cell types that are still React components
  (10 of 16 as of 2026-12-10; `text` and `composite` were already in the core).
- React still matches **12 of 12** with the header cell and three cells drawn from descriptions.
- In a real browser, after identical sort, select and expand actions on both tables of
  `#/table-vanilla`: 219 elements compared, 0 differences. Focus stays on the sort button and row
  elements are reused across a re-sort in the DOM renderer.
- React composition survives for the part converted so far: `Table.HeaderCell` still takes
  `children`, `className`, `style` and native props. Not yet proven for `Table.Row` / `Table.Cell`
  children overrides.

Recommendation: descriptions for the whole table. Decision is Leonard's at the review.

- Exit: **review stop.** Leonard reads the framework-free code, the wrapper and the React example.

### Fixes from Leonard's review ✅ 2026-12-10
Three issues seen in the dev app (and mirrored in Figma), fixed before Phase 3.
- [x] **Select and expand columns are a fixed 40px.** In a table wider than its container they
      shrank to their controls (16px and 24px) while pinned columns kept sticky offsets computed
      from 40px each, which squashed the checkbox column and left a gap before the first pinned
      column (the "padding left of the icon column"). One CSS rule in the core; both renderers.
      Checked in Chromium at full width and at 700px and 300px containers; Safari and Firefox not
      yet checked.
- [x] **Rows that cannot expand keep a ghosted toggle.** `features.expandable` accepts
      `{ when: Condition }`. Every row shows the toggle so the column stays aligned; rows that
      fail get it disabled, are not announced as expandable, and ignore a request to open.
      `Condition` and `evaluateCondition` moved from `table-cells` to the core. The toggle is
      described once in the core (`describeExpandToggle`) and React draws that.
- [x] **Thumbnail aspect ratio.** `aspectRatio` option (`"16/9"` default, `"4/3"`, `"1/1"`,
      `"4:3"`, or a number); an explicit `height` still wins. The thumbnail cell moved to a
      framework-free description, so this exists once.
- Baselines re-recorded on purpose for `selection-expansion` (one row cannot expand) and
  `cells-gallery` (a 4:3 thumbnail column); both renderers match.
- [x] Thumbnails keep a small vertical margin that scales with density, so one as tall as its row
      (4:3 at the default width in a normal row) makes the row taller and never touches the next.
- Figma (2026-12-10, uncommitted in the working tree, library not yet published): the kit library
  has a `Disabled` property on `Table/Expand Toggle` and a `Ratio` property (16:9, 4:3, 1:1) on
  `Cell Content/Thumbnail`; the generator reads `features.expandable.when` and `aspectRatio`.
  Proof table: node `315:1189` in the library file.

### Open appearance becomes the default ✅ 2026-12-10
Leonard explored the open look in Figma and in a dev-app page, then decided: keep boxed, make open
the default.
- [x] `features.appearance: 'open' | 'boxed'` (default `open`), emitted as `data-appearance` on the
      root. The stylesheet is written for open; boxed is one block of remapped tokens.
- [x] Theme: open values on the `--table-*` tokens, boxed values on `--table-boxed-*`, and
      `--table-surface-background` for what an open table sits on.
- [x] Sticky surfaces: sticky header cells, pinned cells and the select and expand columns paint the
      surface with their row's colour over it, so an open table stays see-through where nothing
      scrolls underneath and solid where something does.
- [x] Media columns (thumbnail, icon) are tight and icons centre in their column; header cells now
      carry `data-cell-type`.
- [x] Timestamp cell: `primary: 'relative'`.
- [x] Found with the responsive preview and fixed: drawer, group and status content scrolled out
      of view when the table scrolled sideways (now stays in view); stacked cards had no title and
      stranded pictures and icons on their own lines (now a header line of controls, media and
      title, the title falling back to the first text column).
- [x] Dev app: `#/table-context` (both appearances in a product-like screen) and
      `#/table-context-responsive` (pins, sticky header, breakpoint columns, drawers, stacked).
- Checked in Chromium only. Not yet checked: Safari and Firefox; iOS Safari in particular may not
  honour `background-attachment: fixed`, which the gradient surface relies on to line up.
- Known limits, unchanged: in `page` layout pins are off and a table wider than its container
  overflows it; the Figma library still draws the boxed look (consolidation log row 14).

### Phase 3 — Packaging
- [ ] `theme`: tokens with no React import; plain theme-switch function; hook moved.
- [ ] `table-core` JavaScript importable with no CSS; stylesheet exported as a file.
- [ ] Figma generator imports the built core directly (drop the CSS-stripping workaround).
- Exit: a page with no React and no bundler loads the tokens and the table styles.

### Phase 4 — Core
- [ ] Versioned snapshots; `useTable` returns a fresh view; memoisation test passes.
- [ ] Descriptions with handlers for every part, including select-all, row select, expand, group
      toggle, status rows and the drawer shell. Leaked helpers move in. Labels become core options.
- [ ] Formatters move into the core; the Figma generator's copy is deleted.
- Exit: no renderer contains table logic.

### Phase 5 — Cells
- [ ] All 16 cells as descriptions in `table-cells`, no React dependency.
- [ ] Icons in a neutral form generated from SVG; React nodes still accepted by the React renderer.
- Exit: the cell gallery matches the baseline from one implementation.

### Phase 6 — DOM renderer
- [ ] `table-dom`: full feature set (drawers, row hints, custom group header, cell actions, slots,
      labels, sticky offset), in-place updates that keep keyboard focus.
- [ ] A no-React example page; the built page contains no React.
- Exit: the DOM renderer passes the same scenarios as React.

### Phase 7 — React renderer
- [ ] `Table.*` primitives as shells over part descriptions; cells through the interpreter.
- [ ] Public API unchanged; all six example pages unchanged.
- Exit: parity suite green in CI for both renderers.

### Phase 8 — Docs
- [ ] Table guide ("Without React" becomes a first-class section), DOM contract, cells reference.
- [ ] Playbook v2: core describes, two renderers, parity suite, snapshot rule.
- [ ] Diagram refreshed; `CLAUDE.md`, package lists and changesets.

---

## 5. Out of scope

Storybook · the old-kit interoperability test · Button and other simple components · Figma Code
Connect · virtualisation · fine-grained (per-slice) subscriptions · readable class names ·
browser-level visual regression tests.

---

## 6. Open decisions

| Decision | Recommendation | Resolve in |
|---|---|---|
| Descriptions for the whole table, or for cells only | Whole table, if the slice shows React composition (children, native props, React content) survives. Fallback: cells only, with markup written per renderer as Zag and AG Grid do | Phase 2 review |
| Home of the generic description code | Inside the table packages until a second component needs it | Phase 2 |
| Theme hook home | A React-only entry next to the tokens, or `ui-kit` | Phase 3 |
| React Compiler in the test suite | A memoisation test now; add the compiler as a dev dependency only if a consumer adopts it | Phase 4 |
| Neutral icon format | Description objects generated from SVG files, sharing the `figma:icons` source | Phase 5 |
| Where this branch lands | Its own pull request into `feature/table` | End |

---

## Sources

- Zag and Ark UI: <https://github.com/chakra-ui/zag>, <https://ark-ui.com/docs/overview/about>
- TanStack Table v9: <https://tanstack.com/blog/tanstack-table-v9-reactivity>,
  <https://tanstack.com/table/latest/docs/framework/react/guide/react-compiler>
- AG Grid: <https://www.ag-grid.com/blog/why-ag-grids-react-rendering-matters/>,
  <https://www.ag-grid.com/blog/react-ui-overview/>
- MDC Web: <https://github.com/material-components/material-components-web>
- Carbon web components: <https://medium.com/carbondesign/carbon-web-components-v2-release-candidate-2f3acb940406>
- React on interior mutability:
  <https://react.dev/reference/eslint-plugin-react-hooks/lints/incompatible-library>
