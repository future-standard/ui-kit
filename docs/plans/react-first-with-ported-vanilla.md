# React First, with a Ported Vanilla Kit — Plan

Status: **Agreed as an experiment (2026-12-14). Phase 1, the React version, built and awaiting
review. Phases 2 and 3 not started.** ·
Branch: `feature/react-first` (off `feature/table-framework-free-core-with-storybook`) · Vanilla
kit: a separate repository, to begin as a local one beside this one

This is an experimental phase. It may be taken through to the production kit, or what is learned
may be redone from `main`. It does not have to be perfect; it has to show whether the direction
works.

The direction built so far (one framework-free source drawn by a React renderer and a plain-DOM
renderer) is **pinned, not dropped**: it stays on
`feature/table-framework-free-core-with-storybook` as the strongest version of that idea, and
this plan reuses most of it. This document sets out a second direction, what has to be
considered, whether it is viable, and how to carry it out.

---

## 1. The direction

1. **Components are built in React first**, in this repository, as ordinary React. Tests are
   Storybook stories, unit tests and the linter.
2. **When a change lands on `main`, Claude ports it** to a second kit written in TypeScript with
   no framework ("vanilla").
3. **The vanilla kit lives in its own repository.** It uses the same CSS modules, unchanged, and
   as far as possible the same tests, unchanged.
4. **A vanilla user writes JSX**, compiled by TypeScript, not only function calls.

```
   this repository (React)                         the vanilla repository
   ─────────────────────────                       ──────────────────────
   Button.tsx, Table.tsx …   ── ported by Claude ──▶  Button.tsx, Table.tsx …   (no React)
   CSS modules, theme        ── copied as they are ─▶  the same files
   logic with nothing to draw ─ copied as they are ─▶  the same files
   stories, recorded output  ── copied as they are ─▶  the same files: the port passes or fails
```

**What it is for:** this repository reads as ordinary React, with no layer between a component
and its markup, and the vanilla kit can be audited on its own, with no React anywhere in it.

**What it costs:** today the two forms cannot differ, because there is one source. After this
they are two sources, kept the same by tests and by a port that runs on every change. The
complexity does not go away; it moves out of this repository into a second one and a pipeline.

## 2. What is copied, what is ported, what is written once

| | Lines today | In the vanilla repository |
|---|---|---|
| CSS modules (button, table, cells) | 1,828 | **Copied.** A check fails if a copy differs from its original |
| Theme tokens | 1,353 | **Copied** |
| Rules and calculations: the table's schema, the next sort, selection, the row model, validation, formatters | about 1,500 | **Copied**, with their tests |
| Stories and their recorded output (36 stories today) | | **Copied.** They are the definition of "the same" |
| Rendering: what each component is made of | about 1,450 | **Ported by Claude** |
| The engine that draws and updates a page with no framework | 775 | **Written once**, vanilla only. It exists already |

So for the kit as it stands, about a fifth of the code is ported; the rest is copied by a
script or exists once.

## 3. Considerations

### 3.1 How a vanilla component updates the page

React answers "what happens when a prop changes" for us. A vanilla kit has to answer it once,
or every port invents its own answer. Three options:

| Option | A consumer writes | For | Against |
|---|---|---|---|
| **A. Descriptions and a small renderer** (what exists) | `render(<Button loading={saving}>Save</Button>, element)`, and again when something changes; the same elements are updated in place | Works like React, so a React component ports almost line for line. Built, with 29 tests, and it passes every recorded story today | A 775-line engine to own |
| B. JSX makes real elements at once | `document.body.append(<Button>Save</Button>)` | Nothing between JSX and the page | Each component needs hand-written update code. A sort or a selection in the table becomes a rewrite, not a translation. Hardest to port and to test |
| C. Custom elements | `<fs-button design="primary">` | A web standard | A different public API from React's; tests and stories could not be shared |

**Recommended: A.** In this repository the descriptions were a layer wrapped by React, which is
where the awkwardness came from. In a vanilla kit they are not a wrapper; they are how it draws.

### 3.2 JSX for vanilla users

JSX is only a way of writing function calls; TypeScript compiles it to whatever the project
names. The kit's own JSX already accepts a component as a tag, so this works with what exists:

```tsx
// tsconfig: "jsx": "react-jsx", "jsxImportSource": "<the vanilla kit>"
render(<Button design='primary' onClick={save}>Save</Button>, element);
```

JSX needs a compile step. A page with no build step keeps the function call
(`Button({ design: 'primary', children: 'Save' })`), which is what the JSX compiles to.

Why the no-framework examples show function calls today: they were written for the page with
no build step, and the components took two arguments (`describeButton(options, children)`), so
they could not be used as tags. Nothing prevented JSX; it was not offered.

**To decide (3.2a): the vanilla JSX uses React's prop names** (`className`, `onClick`,
`htmlFor`). Recommended, because then a story, a test and a code snippet are the same text in
both kits. The alternative, HTML names (`class`), is truer to "vanilla" and makes every shared
file differ.

### 3.3 Sharing the tests

| Test | Shared how | Condition |
|---|---|---|
| Recorded output (markup, and for scripted stories each step's changes and callbacks) | Copied, byte for byte | None. This is the strongest check and it exists |
| Stories | Copied. The same file is compiled with React's JSX here and the kit's JSX there | A story holds settings and scripted steps only: no hooks, nothing React-only |
| Tests of logic | Copied with the logic | None |
| Component tests written with Testing Library | Copied, with `render` supplied by each kit | They use `render`, `screen`, events. A test of a `ref` or a hook is React's own and stays here |
| Linter | The same config, plus "no React" in the vanilla repository | |

A few tests will exist on one side only: React's `ref` and hooks here; updating in place,
cleaning up, and the page with no build step there.

To verify in the first pass, not assumed: that Storybook's no-framework flavour
(`@storybook/html-vite`, published at the version in use, 11.0.4) accepts story files in the
format used here, and how its docs page gets a props table without React's type reader.

### 3.4 What the tests do not cover can drift

This is the central risk. With one source, the two forms were the same by construction. With a
port, they are the same **only as far as the tests say**. Markup, attributes, callbacks and
scripted clicks are covered. Not covered today: keyboard handling, where focus goes, timing,
listeners left behind after removal, anything visual that is only CSS (shared, so safe).

So every behaviour that matters has to become a story or a test here first, before it can be
trusted there. That is a discipline to add, and it is also simply good testing.

### 3.5 React code has to stay portable

A port is reliable when the React component is thin. The rule that makes it so:

- **Rules and calculations live in plain TypeScript functions**, with no React in them. These
  are copied, never ported.
- **State is held by React**, in a hook that calls those functions (decided 2026-12-14; see
  section 9). The hook is React's own and is not copied.
- **A component file is markup.**
- Stories hold settings, not hooks.

This keeps the rules written once for both kits, while the React kit holds state the way any
React code does.

### 3.6 The pipeline

Checked against the current documentation (2026-12-14):

| Question | Finding |
|---|---|
| Can Claude run unattended on an event? | Yes. The Claude Code GitHub Action takes a fixed prompt on any workflow event, and `claude -p` does the same from a script. Tools, turns and a spending cap can be limited. The documentation has no example started by a push, so that is to be tried, not assumed |
| Can a run in this repository open a pull request in the other? | Not with the action's own token: it is limited to the repository its workflow is in. The documentation advises against a long-lived personal token |
| So where does the port run? | **In the vanilla repository**, where it needs to write. It reads this repository, and is started by an event sent from here or by a check on a schedule |
| Is there a hosted alternative? | Yes: cloud scheduled tasks can clone several repositories and start on a merged pull request (not on a push). Their documentation uses a library port as an example. They are a research preview |

Proposed shape of one run:

1. **Find the range**: the last ported commit is recorded in the vanilla repository.
2. **Copy** (a script, no AI): CSS, theme, logic, stories, recorded output, shared tests.
3. **Port** (Claude): only the component files, following the porting guide kept in the vanilla
   repository. It runs the linter, type-check, tests and stories until they pass or a limit is
   reached.
4. **Open a pull request** naming the source commit, what changed, and anything it could not do.
5. **Merge**: reviewed by a person to begin with. Later, automatic when the checks pass and only
   component files changed.

To decide (3.6a): **port after a change is merged here** (as proposed, simple, but the vanilla
kit is briefly behind and a failed port is found late), or **port while the change is still a
pull request**, so both are reviewed and merged together (stronger, slower, and a failed port
holds up the React change).

Other points: runs must happen one at a time and in order; each merge here should be one commit;
a fix made directly in the vanilla repository may touch only ported files; and there has to be a
way to port a component again from scratch if drift is suspected.

### 3.7 Review and trust

The vanilla kit exists for products that must limit what they depend on. Code written by a
model and merged unseen may not be acceptable to those products. Assume a person reviews every
port at first, and decide later whether passing checks are enough.

### 3.8 Two repositories to keep in step

- Versions move together: vanilla `1.4.0` is the port of React `1.4.0`, and says which commit.
- Published names: to decide later (a separate scope, or a suffix).
- Two Storybooks with the same structure. Storybook can show one inside the other.
- The documentation hub's React / No framework switch goes; each Storybook speaks one form.

### 3.9 What is unproven

- That Claude ports a change unattended, correctly, from the diff and a guide. Everything so far
  was done in conversation.
- Components with state of their own that is not yet separated out: a menu, a date picker, a
  dialog with trapped focus. The button and the table are the easy and the well-prepared cases.
- The cost and time of a port, and how often a person has to step in.

## 4. Viability

| Claim | Evidence today |
|---|---|
| The same recorded tests can judge both kits | The table's recordings were first made from the table when it was plain React. The no-framework table later reproduced them unchanged, and still does |
| A vanilla kit that passes them exists | On the pinned branch: the engine, the button, the table, its cells. 36 stories pass in both forms |
| The React-only components existed | `feature/table` has the table (618 lines), its cells (365) and the buttons as plain React |
| Logic and CSS need no port | They contain no React today |
| Storybook can run with no framework | `@storybook/html-vite` is published at the version in use |
| Vanilla users can write JSX | The kit's JSX already takes a component as a tag |
| Claude can be started by a merge and open a pull request | Documented; the cross-repository detail shapes where it runs (3.6) |

**Assessment: viable.** The first two steps (a React-only kit, and a first vanilla kit) are low
risk, because both have existed and the recorded output says exactly when each is right. The
part that decides whether the direction is worth it is the third: an unattended port of real
changes. The plan puts a go or no-go there, before any pipeline is built.

It is viable largely **because of** the work now pinned: the recorded stories are the contract a
port needs, and the engine is the vanilla kit's foundation.

### Against the pinned direction

| | Pinned: one source, two renderers | This: React first, ported |
|---|---|---|
| Reading the main repository | A component's markup is a description, drawn by React | Ordinary React |
| How the two forms stay the same | By construction | By tests, and a port on every change |
| Delay before vanilla has a change | None | One pipeline run, plus review |
| What can drift | Nothing drawn | Whatever no test covers |
| Running cost | None | Model usage and review time on every change |
| Repositories, Storybooks, releases | One | Two |
| Vanilla user writes | Function calls | JSX, or function calls |
| Auditing the vanilla kit | Shares a repository with React code | On its own |

## 5. Decisions (Leonard, 2026-12-14)

| # | Question | Decided |
|---|---|---|
| 1 | What the React kit is | **Ordinary React, as in `scorer-ui-kit`**: components, and hooks that serve React projects (`useTable`, `useThemeToggle`, and the like as components need them) |
| 2 | What the vanilla kit is | **Components.** What a component needs to work is ported. State management beyond that is the implementer's choice, so React-only conveniences such as hooks have no vanilla counterpart |
| 3 | How the vanilla kit draws and updates (3.1) | **A basic renderer, offered as an example pattern.** It can be used in a project, but an engineer is expected to replace it with their own. The kit stays unopinionated about it |
| 4 | Prop names in vanilla JSX (3.2a) | **React's names**, mirrored, to keep the two repositories as alike as possible |
| 5 | Logic in plain TypeScript, copied not ported (3.5a) | **Yes** |
| 6 | The table | **One package** |
| 7 | When to port (3.6a) | Not important yet. The thinking: a merge to `main` in the lead repository starts a Claude task somewhere; it does the port on a new branch and opens a pull request to `main` in the vanilla repository. Possibly also a branch that every port is merged to automatically |
| 8 | Names of CSS custom properties | **No underscore.** A value a product may want to change is a token in the theme, so it can be customised there. One the component uses for itself is named for what it is, component first (`--button-height`, `--button-label-line-height`) |
| 9 | Where a component's state lives | **In React, in a hook.** The rules and calculations stay plain functions; the state-holding code leaves the logic folder |

**On decision 3.** It follows that a vanilla component must not depend on the renderer: it
returns a plain description of its markup, and the renderer is one small way of putting that on
a page. Section 3.1's option A stands, with the renderer as an example and not the kit's engine.

**On decision 7, the open point: what if a port's pull request is rejected.** Ports are made in
order and each builds on the last, so one cannot simply be dropped: the next would be made on
top of nothing. Two ways to keep it simple. A rejected port is **amended, not removed**: the fix
goes on the same branch, or as a new change in the lead repository that is ported after it. And
the automatically merged branch is the only place ports land unseen; `main` in the vanilla
repository moves forward only to a commit on that branch that a person has accepted. Rolling
back then means not moving `main` forward, and nothing has to be re-merged.

## 6. Carrying it out

Three phases, in the order agreed. Each ends with a check that can be read off.

**Phase 1 — The React version** (`feature/react-first`). *Built 2026-12-14; see section 7.*
- `Button`, the table's parts and its cells become plain React components with their own markup.
- The table becomes one package: `@future-standard-ui/table`, with its logic in plain TypeScript
  under `src/core/` (also importable on its own as `@future-standard-ui/table/core`).
- Removed from this repository: the description format and its renderers (`packages/view`),
  the plain-DOM table (`table-dom`), the `describe` files, `apps/plain`.
- Kept: the logic, the CSS modules, the theme, the stories and their recorded output, Storybook
  as the documentation hub with its generated page, sidebar rules and guides.
- The Storybook setup loses everything that existed for two forms.
- **Done when:** every recorded file is reproduced with no change, and lint, type-check, tests
  and build pass. Then the example components are reviewed before Phase 2 starts.

**Phase 2 — The vanilla kit** (a new local repository beside this one).
- The same import structure and the same tooling as here.
- A script copies the shared files (CSS modules, theme, logic, stories, recorded output) and
  records which commit they came from.
- Components are ported from the React ones, usable as JSX tags, with a basic renderer as an
  example.
- Its own Storybook, same stories, showing JSX. The page with no build step moves here.
- A porting guide is written from what the port needed.
- **Done when:** the same recorded files pass unchanged, nothing shipped mentions React, and the
  result has been looked at and judged good.

**Phase 3 — The porting workflow, as a proof of concept.** Not a working pipeline yet: enough to
show it can work.
- A few real changes made in React (a new setting on the button, a new cell, something with
  state and keyboard behaviour of its own), each ported by Claude run from the command line with
  only the change and the porting guide.
- Recorded for each: did it pass unaided, how long, what it cost, what a person had to fix, what
  the tests missed.
- A written design for the automated version (where it runs, what starts it, the branch that
  ports land on), from what the trial showed.
- **Done when:** there is enough evidence to say whether to build the pipeline.

## 7. Phase 1, as built (2026-12-14)

**The check passed.** With the button, the table's parts and the 16 cells rewritten as plain
React, all 36 recorded stories are reproduced and no recorded file changed. 141 package tests,
lint, type-check and build pass.

| | Before (pinned branch) | After |
|---|---|---|
| Packages | `view`, `button`, `table-core`, `table-cells`, `table-dom`, `table`, `tables`, `theme`, `ui-kit` | `button`, `table`, `theme`, `ui-kit` |
| A component's markup | A description, drawn by a React renderer and a plain-DOM renderer | In its own `.tsx` file |
| The table's logic | The `table-core` package | `packages/table/src/core/`, also `@future-standard-ui/table/core` |
| Storybook's shared setup | Draws and compares two forms; a React / No framework switch. 1,078 lines | Draws one form. 842 lines, of which 118 are the markup serialiser that moved in from `view` |
| Table pages in Storybook | State their own install and import lines | Follow the convention every component uses |
| Lines changed | | 1,115 added, 4,447 removed |

**What carried over unchanged:** the CSS modules, the logic and its 115 tests, the stories, the
recorded files, the generated docs page, the sidebar rules, the guides.

**Where the React came from.** The table's parts were the plain-React file on `feature/table`,
brought up to today's markup (the expand toggle that is disabled on rows that cannot expand, the
wrappers inside the drawer and status rows). The cells were rewritten from the descriptions,
which were already JSX: the changes were `class` to `className`, a handler taking React's event
in place of `{ checked, value }`, and React nodes in place of descriptions for icons and
placeholders. Nearly line for line, which is evidence for how the port will go in the other
direction.

**Noticed on the way**

- The logic entry is worth having on its own. The Figma generator, a Node script, loads
  `@future-standard-ui/table/core` directly, because that entry has no React and no stylesheet
  in it. A server validating a schema could do the same.
- One logic test read a file from disk and had relied on running outside a browser-like test
  environment. It now says so. Tests in `core/` should not assume a DOM.
- A lint rule cannot see `aria-hidden` when it arrives through a spread, so decorative icons
  state it on the element.

**Documents on `feature/react-first` that describe this direction:** `CLAUDE.md`,
`docs/approach.md`, `docs/storybook.md`, this plan, the button page, the top of the table guide,
`README.md`, `llms.txt`.

**Documents that still describe the pinned direction:** `docs/plans/storybook.md` and
`docs/plans/table-framework-free-core.md` (both are records of that work) and the two PDF
reports. The playbook, the table's guides and the DOM contract were brought in line with this
direction on 2026-12-14 (section 10).

**For Phase 2, things this phase settled**

- The vanilla kit's package and import shape mirrors this one: `…/button`, `…/table`,
  `…/table/core`, `…/theme`.
- What is copied: `packages/*/src/core/`, the `*.module.css` files, the theme's CSS,
  `*.stories.tsx` with `stories.shared.tsx`, `packages/*/baselines/`, and from `.storybook/`
  the recording and serialising code.
- What is ported: `Button.tsx`, `Table.tsx`, `DataTable.tsx`, `cells/*.tsx`, and the examples in
  `src/examples/`. `useTable.ts` and
  `useThemeToggle` are React conveniences with no vanilla counterpart; the vanilla table needs
  its own small way to mount and update.
- The engine and the earlier vanilla components on the pinned branch are the starting point and
  the reference answer.
- To verify first: that Storybook's no-framework flavour accepts these stories files as they
  are, and that a story's JSX (`icon: <DownloadIcon />`) compiles there with the kit's own JSX.

## 8. Custom property names (2026-12-14)

Decision 8 was applied to the three stylesheets before the vanilla kit copies them.

- **Table sizes are in the theme, one token per variant.** Per density: row height, cell
  padding and text size (`--table-normal-row-height`, `--table-compact-row-height`,
  `--table-comfortable-row-height`, and so on). Per appearance: header text size, header letter
  spacing, cell weight and radius (`--table-open-*`, `--table-boxed-*`). The table has its own
  value for each (`--table-row-height`), set on its root to the standard variant's token and
  switched by attribute.
- **A table inside another keeps its own density and structure**, because every table sets
  those values for itself. Checked: a standard table placed inside a compact one gets 48px rows,
  and an open one inside a boxed one gets no radius.
- **Button.** The second name is gone: it reads the theme's `--button-height`,
  `--button-h-padding` and `--button-font-size`, and a size gives them other values on the
  button itself. Its size scale (24, 28, 40px) is still written in its stylesheet; moving it to
  theme tokens the same way as the table's densities is the natural next step.
- **A row's colour and a progress bar's fill** use the theme's token directly, given another
  value on the element for each state.
- **Values that belong to one table or one cell** kept a name of their own:
  `--table-max-height`, `--table-sticky-top`, `--table-pin-offset`, `--table-surface`,
  `--table-cell-thumbnail-width`, and so on.

**Check.** Computed styles of 606 elements across 19 stories (heights, paddings, text sizes,
colours, sticky and pinned offsets) were the same before and after. 14 recorded files changed,
each exactly the old file with the properties renamed in inline styles.

**What is left**

- An open table inside a boxed one still takes the boxed table's colours. The colours are the
  one place a boxed table changes the theme's own tokens on itself, so an inner table has no
  name left to read the open colours from. No selector can stop it, because it is inheritance,
  not a rule matching the wrong element. Closing it means `--table-open-*` colour tokens, the
  same pattern as the sizes; about 15 of them. Left as an accepted edge case.

## 9. Where the table's state lives (2026-12-14)

The logic folder had held two different things. Only one of them was a compromise on the React
side, and it has moved.

| In `packages/table/src/core/` | What it is | Now |
|---|---|---|
| `schema.ts`, `domContract.ts`, `screen.ts`, `table.ts` | **Definitions.** What a schema is, the parts and their attributes, what a cell can see, the options a table takes and what its handle offers (types) | Stays |
| `state.ts` | **The shape of the state**, and three small rules for changing it (open rows, hidden columns, pins) | Stays |
| `sorting.ts`, `selection.ts`, `conditions.ts`, `status.ts` | **Rules.** The next sort after a click, single and multiple selection, select-all, when a row can open, which status to show | Stays |
| `accessor.ts`, `columns.ts`, `rowModel.ts`, `format.ts`, `validate.ts` | **Calculations.** Reading a value by path, visible columns, header groups, pin offsets, building the rows and groups, formatting, schema validation | Stays |
| `store.ts`, and `createTable` in `table.ts` | **Holding the state.** A store of our own, and an object that kept the state, resolved what the screen controlled, cached what was worked out, and told React when to draw | **Gone** (460 lines). `useTable` holds the state with `useState` (247 lines) |

About 1,500 lines of definitions, rules and calculations stay, with their tests. They hold no
state.

**What `useTable` is now.** A hook that keeps each part of the state with `useState`, lets the
screen control any part by passing it in `state`, works out the rows and columns with
`useMemo`, and returns a handle the parts read from. The rules it applies are the functions in
`core/`. It no longer subscribes to anything, and the version counter that the earlier store
needed to keep memoised components in step is gone: React state does that by itself.

**Check.** All 36 recorded stories are reproduced with no change, including the 13 scripted
table scenarios (uncontrolled and controlled sorting, selection, open rows, groups, status).
The tests of the table's state were moved from the store to the hook: 24 tests of what the
table keeps, what the screen controls, what is reported, and when the handle changes.

**What changed for anyone using it**

- `createTable`, `createStore` and the handle's `subscribe`, `setOptions`, `getVersion` and
  `getOptions` are gone. `getStatus()` is new on the handle.
- `@future-standard-ui/table/core` still loads with no React, and now offers functions and types
  only, not a ready-made table.

**For the vanilla kit.** It gets the rules and calculations unchanged. It does not get a state
holder from here: a vanilla table is given its state and reports what the user did, and the kit
shows one small example of holding that state, which a project replaces with its own. The
earlier `createTable` on the pinned branch is a ready reference for that example.

## 10. Clearing up before the vanilla kit (2026-12-14)

Leonard reviewed the React version and asked whether it was as lean as the direction needs.
What follows was decided and done in that review. The rule behind all of it, in his words:
"focus on clearing things up here to reduce noise that doesn't have clear benefit for our
approach."

| | Decision | Leonard's words |
|---|---|---|
| 1 | What `useTable` returns is plain values and actions. The names left from the object it used to wrap are removed | "Some of that seems obsolete, looking at the names if we assume this repo will be React only. So I would say make a note of how to find this old stuff if it's useful for the vanilla version" |
| 2 | The example app is removed. Storybook is the only place examples live | "The example app doesn't need to stay but we do need everything represented in storybook... if everything is there, then we can get rid of it" |
| 3 | A table sorted by a back end has to be shown in Storybook with no back end running | "is this something we can emulate within storybook effectively? As we won't have that stack running all the time" |
| 4 | Stories are named for the feature they show, not for an area of the component | "a variation story called Rows and one called Columns... this is confusing" |
| 5 | The stacked card layout is written once | "having it four times seems insane" |

### 10.1 What `useTable` returns

| Before | After |
|---|---|
| 25 members, most of them functions around values the hook already held: `table.getRowModel().rows`, `table.getVisibleColumns()`, `table.getState()` | Values: `schema`, `state`, `status`, `rows`, `groups`, `columns`, `headerGroups`, `pinLayout`, `selection`, `rootAttributes`. Actions: `toggleSort`, `toggleRowSelected`, `toggleAllRowsSelected`, `toggleExpanded`, `toggleGroupCollapsed`. The three attribute functions for a header cell, a cell and a row |
| Type `TableInstance` | Type `TableHandle` |

Removed, because nothing outside the hook and its tests called them: `getState`, `setState`,
`getColumn`, `getColumnSort`, `setSorting`, `getSelectedKeys`, `setColumnVisibility`,
`pinColumn`, and the rules `setColumnVisible` and `pinColumnTo` that only the last two used.
Hidden and pinned columns start from the schema; a screen that changes them holds that part of
the state and passes it in `state`, as it does for sorting.

**Where the earlier code is, should the vanilla kit want it**

| What | Where |
|---|---|
| The object that held a table's state outside React, with every getter and setter (`createTable`), and its store | Branch `feature/table-framework-free-core-with-storybook`: `packages/table-core/src/table.ts`, `packages/table-core/src/store.ts`. In this branch's layout: `git show 360b600:packages/table/src/core/table.ts` and `…/core/store.ts` |
| A table with no framework, mounted into an element and updated in place (`mountTable`) | Same branch: `packages/table-dom/src/mountTable.ts` |
| The generic updater that changes existing elements in place, and the kit's own JSX | Same branch: `packages/view/src/dom.ts`, `packages/view/src/view.ts` |
| A page with no framework and no build step | Same branch: `apps/plain/` |
| The rules for hiding and pinning one column | `git show 0be5f4a:packages/table/src/core/state.ts` |

### 10.2 The example app is removed

`apps/dev` is gone, with its `pnpm dev` script. What each of its pages showed, and where that
is now:

| Page of the app | In Storybook |
|---|---|
| Buttons | Components → Button. The product's override (a taller, green button through the theme's values) is the new example `Customised by a product` |
| Table, schema-driven | Components → Table → `Default`, with a switch for each feature |
| Table, controlled and sorted by a server | Components → Table → `Sorted by a server` (new), and the scripted `ServerSortingSteps` |
| Table, cell gallery | Components → Table cells |
| Table, responsive: pinned columns, columns that change with width, a header that sticks | Components → Table → `Pinned columns`, `Responsive`, and the new example `Sticky header` |
| Table, hand-composed from the parts | Components → Table parts (new) |
| Table in a stand-in for a product screen, in both appearances | **Not carried over.** The two appearances are a switch on `Default`. The stand-in screen around the table was scaffolding for the Figma work, about 500 lines that are not the kit's |

Also not carried over: the toolbar that the controlled page swapped for an actions bar while
rows were selected. It was the screen's own code around the table. If a "table with a toolbar"
example is wanted it is a `Blocks/` page, which the kit does not have yet.

Both remain in the repository's history: `git show 2e2d574:apps/dev/src/examples/table-context/Screen.tsx`,
`…/table/ClipsExample.tsx`.

**The published page.** The two workflows that published the example app (`deploy.yml` on a
merge to `main`, `pr-deploy.yml` for a pull request's preview) now build Storybook
(`pnpm build-storybook`) and publish that. The build was run locally; the workflows themselves
have not run.

### 10.3 A back end in Storybook, with none running

A component in this kit never talks to a server: the table reports "sort by this column" and
draws the rows it is given. So Storybook only has to play the screen. A story says what the
screen does when the table reports something, as plain functions by callback name
(`parameters.respond`); the shared setup calls them, and a scripted `wait: 'response'` step
records the result without sitting through the wait. `docs/storybook.md`, section 5, has the
detail.

- It keeps the rule that a story holds no hooks, so the stories file can still be shared.
- It matters more for the vanilla kit than for this one. A vanilla table is given its state and
  reports what the user did, so **every** interactive story there needs something to play the
  screen. This is that mechanism.
- Recorded: `components-table--server-sorting-steps.txt` shows a click reported, the header and
  the loading overlay changing at once, and the rows changing only when the answer arrives.

### 10.4 Story names

| Was | Is | Why |
|---|---|---|
| `Columns` | `Pinned columns` | Same settings and same recorded file. The name says what a reader comes for; the description lists what else the schema shows (header groups, alignment, emphasis, widths) |
| `Rows` | `Expandable rows` | It had held selection, the drawer, grouping and row hints together. Selection and grouping are switches on `Default` already, so the story is now the drawer: what it shows, which rows can open, and a row hint |
| | `Sorted by a server` | New (10.3) |
| | `Sticky header` (Docs page only) | New: it was only in the example app |
| | Page `Table parts` | New: the parts had no example. The example is a component in `packages/table/src/examples/`, because a story holds only settings |

This replaces the earlier choice of grouping the table's stories by area.

### 10.5 The stacked card layout, written once

"Stacked" is the layout a narrow table changes to, where each row becomes a card with a label
beside each value. It is not the drawer that opens under a row.

A schema chooses the width below which a table stacks (`stacked: { below: 'sm' | 'md' | 'lg' | 'xl' }`),
and a container query cannot read its width from a variable. So the layout had been written
four times, once per breakpoint: 131 lines each.

Now four short rules, one per breakpoint, only mark the table element
(`--table-stacked: true`), and the layout is written once under a style query for the mark.

- The stylesheet went from 1,331 lines to 972; the built file from 35.8 kB to 26.3 kB.
- A schema can still choose any of the four breakpoints.
- Every table sets the mark for itself, so a table inside a stacked one is not stacked by it.
- Style queries are in Chrome 111, Safari 18 and Firefox 151 (May 2026). In an older Firefox a
  table that asks to stack does not become cards. Not tested in one.
- Checked: computed styles and positions of 12,620 elements, in every table story at four widths
  and with each breakpoint, are the same as before.

### 10.6 Smaller things

- **The cell tests.** `cells.test.tsx` drew the cells and checked their markup, which the
  cells' recorded stories do. It is removed. What it alone held moved to where the rules put it:
  a thumbnail's size from its options is now a function in `core/` with its test, and the
  default name of a link's action is pinned by the cell gallery's recording.
- **Build config.** The options `react` and `injectCss`, for packages with no React, are gone.
- **Documents.** The playbook's sections on building, the table's five guides and the DOM
  contract now describe this direction.

### 10.7 Where this leaves the React version

| | |
|---|---|
| Recorded stories | 41 (was 36) |
| Package tests | 130: 3 for the button, 127 for the table |
| Table stylesheet | 972 lines (was 1,331) |
| Example code outside Storybook | None |

**Still open**

- The button's sizes are still written in its stylesheet. Moving them to theme tokens, as the
  table's densities were, has not been asked for.
- The theme keeps a small store of its own, which `useThemeToggle` reads. Unlike the table's it
  is shared by the whole page and follows the system setting, so it was left.

### 10.8 Leonard's answers after the review (2026-12-14)

| | Decision | Leonard's words |
|---|---|---|
| A drawer with no content | An expandable table that is given no drawer content has its toggles disabled. There is no default content and no empty drawer | "If the table has those drawers enabled and the user hasn't passed content, we should have the draw toggle in the disabled state, so there isn't really an empty state we can use there" |
| Ready-made drawer layouts | Not now. Possibly later. The plain-text drawer in the examples stays as the basic example | "We want to potentially add different preset drawer layouts in the future but for now we just have the plain text like we have in the example as its own basic example we can use if we want" |
| The stand-in product screen and the selection toolbar | Not needed. They were for seeing the table in context while designing in code, and can be made again if a scenario calls for it | "We don't need that... that is mostly just for seeing how things looked in context as we were designing in code" |
| The published page | The aim is that Storybook is the page, with everything in it. Nothing is to be done about publishing for now | "Ideally moving forward we just have everything in storybook so that becomes the page" |
| The vanilla repository | Not started. Leonard reviews the React version once more first | "Let me take one last pass and review things there" |
| Pushing | Both branches are pushed to GitHub | "Yes please" |

**The drawer rule, as built.** A row opens only when its own rule allows it (`expandable.when`)
and the table has something to show (`renderDrawer`). Without content every toggle is
disabled, and no row carries `aria-expanded`. The rule is in `core/` (`getRowAttributes`, with
its test) and is pinned by the story `PinnedContained`, whose recorded file changed on purpose:
the two rows lost `aria-expanded` and their toggles gained `disabled`.

**The published page, as it stands.** Today's arrangement, as Leonard describes it: the UI kit
has an examples page that links to the Storybook, and the example pages held mixes of
components and extra behaviour that could not easily be made in Storybook. On
`feature/react-first` the example app is gone, so the two
publishing workflows were pointed at Storybook (10.2) to keep them working. They run only for a
pull request or a merge to `main`, and neither has happened. Nothing else was set up.

## 11. Table feedback before the vanilla kit (2026-12-14)

Leonard's feedback on the tables, and what was done for each.

| | Asked | Leonard's words |
|---|---|---|
| 1 | Single selection is removed | "it's nothing we've ever used nor expect to use, so let's simplify" |
| 2 | An open table sits flush with its story | "can we remove the padding so it sits flush to the story window" |
| 3 | Sticky headers, with an offset, and sticky group headers | "an option to make table headers sticky so as they reach the top of the screen, they stick... sometimes we have a top bar so it would need to stick under that... a second boolean for group header stickiness... If the headers are sticky, it should stick under it" |
| 4 | Docs pages follow the light and dark switch | "otherwise they look broken, and are otherwise bright after you've been looking at a lot of dark" |
| 5 | No line under the last row before a group header | "the last row before a group header, remove the bottom border" |

### 11.1 Selection

`features.selection` is on or off: `selection: true`. Single selection is gone, with its radio
buttons, its rule, its styles and its story; and with only "none" and "multiple" left, Leonard
chose on/off over the two words ("Update it").

- The root's attribute is `data-selection="true"` (was `data-selection="multiple"`), which is
  how every on/off feature is written. Six recorded files changed by that one attribute.
- The eight Figma example schemas in `docs/figma/examples/` were changed with it, and the
  generator and its Figma script read on/off. The scripts the generator writes for all eight
  are the same as before apart from that value.

### 11.2 Sticky headers

Most of this was already in the table: `features.stickyHeader`,
`features.grouping.stickyGroupHeader`, and an offset. What was missing is that it did not work
as one option. A header only stuck to the page in the `page` layout, which had to be asked for
separately; with the default layout, switching `stickyHeader` on did nothing unless the table
also had a height.

What changed:

- **`stickyHeader: true` now sticks to the screen by itself.** A table with a sticky header (or
  sticky group headers) and no height of its own takes the `page` layout without being told.
  The rule is `resolveLayout` in `core/`, with its test; `DataTable` applies it. `layout` can
  still be given, and then it is used as given.
- **The offset is `stickyOffset`** (was `stickyTop`), and it is also a theme token,
  `--table-sticky-offset`, so a product with a bar across its top sets it once for every table.
  It applies only where the header sticks to the page.
- **Group headers** rest under the column header when both are sticky, offset included. That
  was already so; it is now shown and recorded.

**The limit that remains.** A header cannot both stick to the page and sit inside a box that
scrolls sideways: that is how sticky positioning works in CSS. So there are two cases, and the
table picks by whether it has a height:

| | Sticks to | The table |
|---|---|---|
| No `maxHeight` | The page, below the offset | Has no scroll area of its own: it does not scroll sideways by itself, and pinned columns are ignored |
| With `maxHeight` | The top of the table | Scrolls inside itself. Pinned columns work. The offset does not apply |

Having both at once (stick to the page, and scroll sideways with pinned columns) would need a
script that moves the header as the page scrolls, or the newer scroll-driven animations in CSS.
Neither was built. Asked whether screens need both, Leonard said "That's a possibility", so it
is a likely follow-up and not a settled no.

One more thing a reader will see: while one sticky group header gives way to the next, the two
overlap for a moment, the next sliding over the last. Headers inside one table cannot push each
other out.

**In Storybook.** `Sticky header` is a story of its own: 24 rows in four groups, under a bar
48px high. Checked in the browser: the header rests at 48px and each group header at 96px
while the page scrolls. On the Docs page that example has a window of its own to scroll in.
The earlier example, a sticky header in a table with a height, stays on the Docs page.

### 11.3 Storybook

- **Flush.** The table's stories use Storybook's `fullscreen` layout, so an open table reaches
  the edges of its story, as it does on a page. A boxed table still gets a 16px margin,
  including when `Default` is switched to boxed.
- **A bar across the top of a story's page** (`parameters.page.topBar`), for a component that
  has to stick under one. It is Storybook's own and is not recorded.
- **Docs pages follow the theme switch.** A docs page is not a story, so it was never told the
  toolbar's choice; it now listens for it (`DocsContainer.tsx`). An example in a window of its
  own on a docs page is a second Storybook that the toolbar does not reach, and it announces
  its own theme to the page around it; it now starts with that page's theme and follows it
  (`theme.ts`). Checked in the browser in both directions.

### 11.4 The line above a group header

The last row before a group's header draws no line under it, in the table and in the stacked
card layout. When that last row is open, its drawer draws none.

### 11.5 The Responsive story, in a box to drag

Asked for by Leonard: "wrap it in a resizable container that allows us to drag to resize it and
see it going from table down through the various stacked sizes", with "some toggles to jump to
the key sizes".

The story had drawn the table three times, in boxes of 360, 600 and 840px. It now draws it
once, in a box whose edge is dragged (or moved with the arrow keys). Above the box are a button
for each of those widths, one for full width, and the width the box has now. It is a setting
any story can use (`parameters.widths`), and it replaces the three boxes, which nothing else
used.

The box is Storybook's and is not recorded. Nothing is lost by that: the table's markup is the
same at every width, and it is the stylesheet that responds. Checked in the browser: stacked
cards at 360px, the combined Traffic column at 600px, separate In and Out at 840px.

### 11.6 Recorded files

41 stories, as before: `SelectionSingle` is removed and `Sticky header` (on the page) is new.
Changed on purpose:

- `sticky-header` was renamed `sticky-header-inside`, with the same content.
- `layout-page` has the offset's new name; `grouping` gained a height, so that it still records
  sticky headers inside a table.
- Six files have `data-selection="true"` where they had `"multiple"`.
- `responsive` holds the table once where it held it three times.

## 12. Loose ends before Phase 2 (2026-12-14)

What is not finished, not checked, or left as it is on purpose, as the React kit stands on
`feature/react-first`. Nothing here blocks the vanilla kit from starting.

### 12.1 Built, but never run where it counts

| | State |
|---|---|
| The two publishing workflows (`deploy.yml`, `pr-deploy.yml`) | Changed to build and publish Storybook. `pnpm build-storybook` works locally. Neither workflow has run |
| CI (`ci.yml`), including the job that runs the stories in Chromium | Runs on pull requests only, and there is none for this branch. Every check passes locally |
| Browsers | Everything was checked in Chromium. Safari and Firefox have not been looked at. The stacked card layout needs Firefox 151 (May 2026) or later, and an older Firefox was not tested |
| Releasing | The release notes were rewritten to name the packages there are now (`.changeset/react-first-kit.md`); the release tool accepts them. Nothing has been released: every package is at 0.0.0 |

### 12.2 Known gaps in the React kit

| | State |
|---|---|
| A header that sticks to the screen on a table that also scrolls sideways or pins columns | **Done, 2026-12-14** (section 13.1), in the stylesheet alone. Still open for sticky *group* headers |
| Sticky group headers | While one gives way to the next, the two overlap for a moment. Making the next push the last away needs a script (section 13.2). Not built |
| A table inside a boxed table | Keeps its own density and stacking, but takes the outer table's colours. Accepted (section 8; again 2026-12-14: "Color inheritance is fine") |
| A table composed from the parts, with drawers | Its expand toggles are enabled by `renderDrawer` on `Table.Root`, even when the drawers are placed by hand |
| The button's sizes | **Done, 2026-12-14**: theme tokens, one set per size (section 13.3) |
| Button colours that fail the contrast check | Left for later, on purpose (Leonard, 2026-12-14: "we will address that in the future now we have that information"). Reported in Storybook's panel; does not fail a story |
| What no story covers | Keyboard handling, where focus goes, timing. Not checked here, and so not something the vanilla kit can be held to |
| Storybook's own frame | The sidebar and toolbar stay light when the page inside is switched to dark |
| The theme's own small store | Left: it is shared by the whole page and follows the system setting |

### 12.3 Figma

| | State |
|---|---|
| Publishing the library | Waiting for a person. What is waiting is listed under `pending` in `docs/figma/table-build-state.json` (the review fixes of 2026-12-10) |
| The Figma components against today's table | Not checked since the table changed: single selection is gone, and `selection` is on/off. The generator and the example schemas were updated; the components in the Figma file were not opened |
| The generator | A prototype with the limits listed in [its guide](../playbooks/figma-table-workflow.md). Sticky headers and row tones are not drawn |
| Code Connect | Not set up |

### 12.4 Documents

| | State |
|---|---|
| `docs/diagrams/*.pdf` (three reports) | Historical: they set out the choice between two renderers and React only, before this direction. The documents index says so |
| `docs/plans/table.md`, `docs/plans/table-framework-free-core.md`, `docs/plans/storybook.md` | Records of earlier work, not descriptions of the kit today |
| The project's pages in Notion | Not updated with this direction |

### 12.5 To settle at the start of Phase 2

These are not loose ends of the React kit. They are what the vanilla kit will meet first.

- **Whether the stories files really run unchanged** in a Storybook with no framework. Three
  things in them are React today: JSX in a story's settings (`icon: <DownloadIcon />`, the icons
  in `stories.shared.tsx`), the example `examples/SiteSections.tsx` (a hook and React parts,
  which is ported like a component), and the types they import.
- **Storybook's shared setup.** `serialize.ts` does not depend on what draws a story, and
  `recording.ts` nearly does not (one import from React). `drawStory.tsx` does: it is React, and
  it now also plays the screen (`respond`), draws the bar across the top of a page, and the box
  that is dragged. It has to be written again for the vanilla Storybook. `snippets.ts` writes
  the code under an example as React JSX. The docs page and its container are React in any
  Storybook, so they carry over.
- **Something has to hold state in every interactive story.** A vanilla table is given its
  state and reports what the user did. `parameters.respond` is the mechanism; the kit's small
  example of holding state is what a story without `respond` would use.
- **The code under each example.** It is written as React JSX from a story's settings. The
  vanilla kit has to show JSX too (section 5).
- **What the port is held to:** 42 recorded stories.

## 13. The last changes before Phase 2 (2026-12-14)

Leonard's answers to the loose ends, and what was done. He then gave the go-ahead: "If we can
address those, let's get started with phase 2."

### 13.1 A sticky header no longer costs the table its sideways scroll

Leonard: "the header as soon as we sticky it detaches from the horizontal scroll of the table?
We should fix that before moving on."

A table with `stickyHeader` and no height of its own now keeps its own sideways scroll and its
pinned columns, and the header still stays at the top of the screen.

- **How.** `position: sticky` cannot do it: inside a box that scrolls sideways it only ever
  sticks to that box. So the header is moved by a scroll-driven animation: it goes down by
  exactly as far as the table has gone up the page, and back up by as much once the table's last
  row is a header's height from the top, so it leaves with the last row. It is in the stylesheet
  alone; there is no script, and nothing for the vanilla kit to port.
- **Simpler outside.** The `layout` option is gone. A table always has its scroll box; whether
  the page scrolls or the table does follows from one thing, whether the table is given a height
  (`maxHeight`). `data-layout` on the root says which (`page` or `contained`), and 23 recorded
  files changed by that one attribute.
- **Browsers.** Scroll-driven animations are in Chrome 115, Safari 26 and Firefox 159 (October
  2026, by one report; not confirmed against Mozilla's own notes). Without them the stylesheet
  falls back to what the table did before: the header sticks, and the table does not scroll
  sideways by itself.
- **Still limited: sticky group headers.** A table whose group headers stick to the screen uses
  the same fallback, because each group would have to be measured (13.2).
- **Checked in Chromium.** The header rests exactly under a 48px bar at every scroll position,
  moves sideways with its columns while the pinned ones stay, and leaves with the last row. A
  first version rested 1px low (the table's own border), which showed the rows passing behind
  it; found by reading the screenshot's pixels.

### 13.2 Could the next group header push the last one away?

Leonard: "it should ideally push the next one away as it comes in. How doable is that?"

Doable, but not in the stylesheet. Inside one table every sticky cell is held by the whole
table, so nothing stops a group's header at the end of its group. To push, each header has to
stop where its group ends, and for that the height of each group has to be known: a small script
that measures the groups when the table is drawn or resized (not while scrolling) and gives
each header its stopping point. The same script would let group headers stick while the table
scrolls sideways (13.1). It would be the table's first script of this kind, and the vanilla kit
would need it too. Not built.

### 13.3 The button's sizes are theme tokens

Leonard: "They're becoming more of a reference so we should follow our standards even if we
replace it all later."

One set of tokens per size (`--button-small-height` and so on, in the theme), and the button
sets its own three values from the set for its size, as the table does for its densities. The
sizes themselves are unchanged, and the example of a product's override still works.

### 13.4 Storybook

The table's cells and parts sit under Table in the sidebar (`Components/Table/Cells`,
`Components/Table/Parts`). Their ids, and so their recorded files, are unchanged.

### 13.5 Keyboard

Leonard asked what was meant by keyboard handling being a loose end.

Everything that can be operated in the kit is a native control (a button, a checkbox, a link),
so Tab, Enter and Space work as the browser provides, and the kit adds no keyboard behaviour of
its own. The loose end is only that no story presses a key or looks at where focus is, so
nothing recorded says, for example, that focus stays on a header's button after it sorts. Two
things could be done, and neither has been:

- Record what is there: a scripted step that presses a key and notes the focused part.
- Arrow-key movement between cells and rows (the "grid" pattern). That is a feature, and a
  sizeable one.

## 14. Phase 2, started (2026-12-14)

Leonard: "If we can address those, let's get started with phase 2."

The vanilla kit is a repository of its own beside this one, `../ui-kit-vanilla` (local, one
commit, no remote yet). It has the button so far, and with it everything a port needs: the
tooling, the sync of shared files, the kit's JSX, the example renderer and a Storybook with no
framework.

### 14.1 What was built

| | |
|---|---|
| Layout and tooling | The same as here: pnpm, Turborepo, Biome with the same rules, Vite library builds, Vitest, Storybook 11. Packages `@future-standard-ui-vanilla/view`, `…/theme`, `…/button` |
| `pnpm sync` | Copies the shared files from a commit of this repository (not its working folder) and records the commit in `SYNC.json`. 49 files so far |
| `pnpm run check` | Fails if a shared file differs from the copy, or if React is imported anywhere in `packages/` (source or build) |
| The kit's JSX | React's prop names (`className`, `onClick`, `strokeWidth`, `style={{ minWidth }}`), written as the HTML and SVG names. Returns plain descriptions. A handler gets the browser's own event |
| The example renderer | `render(description, element)`: draws, then updates in place, keeping elements, focus and keyed order. 9 tests. No component depends on it |
| The button | Ported from `Button.tsx`. **The port changed one line**: the import of React's types |
| Storybook | The core `definePreview` with the no-framework renderer's annotations, and a `meta()` typed by the component's props as React's is. Its own `drawStory` and `settle`; everything else shared |

### 14.2 The check

The 12 button stories, unchanged, pass against this repository's recorded files, with nothing
re-recorded. The vanilla story runner cannot write recorded files at all. To be sure the
comparison is real, the button was broken on purpose (one attribute): every story failed.

The docs page is this kit's, shared. The code under each example is the same JSX, which is
what was asked of the vanilla kit at the start ("a JSX code snippet, not just the function").

### 14.3 Changes made here so the files could be shared

- `.storybook/settle.ts`: waiting for React after a step moved out of `recording.ts`, so the
  recording code has no React in it.
- `DocsPage.tsx` and `DocsContainer.tsx` say on their first line that their JSX is React's.
  Storybook's docs pages are React in any Storybook.
- The docs page takes the npm scope as a setting (`parameters.kit.scope`).

No recorded file changed.

### 14.4 Found on the way

- **Storybook reads the preview file without running it** to find its tags. Naming the preview
  object again after it is defined, even in a type, stops that reading, and every docs page
  disappears with no error.
- **The no-framework Storybook does not read TypeScript**, so a docs page's props table has the
  props' names but not their types or descriptions.
- The porting guide is `docs/porting.md` in the vanilla repository, written from what the button
  needed.

### 14.5 The table (2026-12-15)

Ported as proposed, following section 5 (decision 2) and section 9.

| In the React kit | In the vanilla kit |
|---|---|
| `Table.tsx`, `DataTable.tsx`, the 16 cells, `examples/SiteSections.tsx` | **Ported.** The cells changed in their imports only; the parts in their type names, the root's memo and the select-all box |
| `core/` with its tests, the stylesheets, the JSON Schema, the stories, the recorded files | **Shared**, unchanged. The 99 rule tests run there too |
| `useTable`, which holds the state | `getTable`, which keeps nothing: the state is what it is given, and changes are reported |
| | `createTableState`: a small example of keeping a table's state, for a page with no framework |

**The check.** All 42 stories of this repository pass in the vanilla kit against its recorded
files, with nothing re-recorded: the button's 12 and the table's 30, scripted ones included
(sorting by clicking, selection, open rows, groups, status changes, sorting by a server). With
the example state holder switched off, exactly the three stories where a click changes the
table fail.

**What the port needed in the vanilla kit's JSX**

- **Context.** `Table.Root` hands the table to the parts inside it. The kit's JSX now notes a
  component used as a tag and calls it later, from the outside in (`resolve`), so a part can
  read what the root provides (`createContext`, `readContext`). The example renderer resolves
  before it draws; a project's own renderer would too.
- **Element props as real attributes**, plus `aria-*` and `data-*`, so `Omit<ElementProps, …>`
  works as React's does, and a misspelt attribute is caught.
- **`true` and `false` written as words** where React writes them (`aria-*`, `data-*`,
  `focusable`). The one difference the recordings found.

**In Storybook** the vanilla `drawStory` holds each example's state with the example holder,
plays the screen (`respond`), and draws the bar across the top and the box that is dragged.

**Changed here so the stories could be shared:** the table's stories no longer import React's
types. No recorded file changed.

**Known gaps** (the vanilla repository's `docs/porting.md`): a hand-written snippet in a shared
story is React code; the docs pages there log an internal React error twice, though they draw in
full; there is no page with no build step yet; `getTable` and `createTableState` have no tests of
their own, beyond the stories.

### 14.7 Phase 2: where it stands

Of the plan's Phase 2 (section 6): the same tooling, the sync with a record of the commit, the
components as JSX tags with a basic renderer as an example, the same stories in a Storybook of
its own showing JSX, and a porting guide written from what the ports needed. Not done: the page
with no build step. "Done when" asks for the same recorded files to pass unchanged (yes), nothing
shipped mentioning React (yes, checked on source and build), and the result looked at and judged
good (Leonard's review).

### 14.6 Open

- **Names, for later** (Leonard, 2026-12-15: "Don't worry about the names for now. As we
  formalise, we'll update those things for consistency"). To settle then, together: the npm
  scope of the vanilla packages (`@future-standard-ui-vanilla` is a placeholder; the two kits
  cannot share package names on npm), the vanilla repository's local folder name
  (`ui-kit-vanilla`) against its GitHub name (`ui-kit-plain-js`), and "vanilla" or "plain JS"
  in the documents.
- **Where the vanilla repository lives**: https://github.com/future-standard/ui-kit-plain-js,
  pushed 2026-12-15. Locally `../ui-kit-vanilla`.

## 15. Before pushing this through (2026-12-15)

Leonard: "I think we have our direction down for this but a couple more due diligence things
before we really push this through."

| | Decided | Leonard's words |
|---|---|---|
| 1 | **The plain JS repository is an experiment**, not the official base of the plain JS kit. It may be redone | "for now, I want to consider our vanilla repo an experiment, not our official base for that, as we might re-do it" |
| 2 | **The button is a scaffold**, not the production button. It is to be removed, or replaced with one ported from the designs and the existing kit and brought up to these standards | "that button was intended to be an example to scaffold around and not the full production version" |
| 3 | **The table gets a pass** to make sure it is ready | "we will want to do a pass on the tables to ensure they're ready" |
| 4 | **First, the alongside test.** The kit is meant to be used next to the V3 kit (scorer-ui-kit), so a product can start using it without feature parity and without migrating whole projects. The new table goes into a view of a product, on a local branch that is never pushed, to see both kits living in one code base and drawing in one UI | "the intention of this UI Kit was to be able to use it alongside the V3 UI Kit… This branch is an experiment and not intended to push to the gh at all, just local" |

Order: the alongside test, then the decision on the button, then the table's pass.


## 16. The road to the first pull request (2026-12-16)

| | Decided | Leonard's words |
|---|---|---|
| 1 | **The pull request is the end result, squashed.** A copy of the development branch, squashed onto `main`, without the history of the experiments. One large pull request, accepted as a one-off | "we'll probably want to clone our development branch and then… squash it? We basically don't want all the historical experiments at that point in the branch but just the end result. I know this will be a big PR but as a one off this is understood" |
| 2 | **The action buttons keep their size** (the alongside notes, 8) | "The action icons are the right size" |
| 3 | **Rows stack into cards by default**, with a switch to keep them rows. Built: `features.stacked` is on below `md` unless a schema says otherwise; `false` switches it off | "it should be on by default though we might end up switching it off for projects" |
| 4 | **The order from here:** the first pull request, code first; then its documentation; then the vanilla port workflow, formally | "Let's focus on the initial PR and being code focused. Then we shall consider the documentation side. And then after that, we'll look at the vanilla js port workflow formally" |
| 5 | **The last step before the pull request is submitted is Leonard's own check of the code.** Small design differences are addressed later (2026-12-16) | "Code final check on my side will be the last thing before PR submits. Small design discrepencies will be addressed later" |
| 7 | **A draft pull request now** (2026-12-22), with the release note brought up to date and the pending-row fix. The theme's import split, a readiness pass and the documentation pass follow as their own steps: the work went through the process in a more isolated way than this plan's order | "action point 1. Fix 2. We diverge from the plan slightly here as we've worked through the process in a more isolated way. Then if you can make a draft PR" Opened as draft https://github.com/future-standard/ui-kit/pull/14, from `feature/react-first-table` (one squashed commit; its tree is the development branch's) |
| 8 | **Two pull requests, not one** (2026-12-22): the foundations (the kit as plain React, Storybook, the button, the tooling, the approach) against `main`, then the table on top. Each has its own release note (`.changeset/react-first-kit.md`, `.changeset/table.md`). In the foundations, nothing points at a file or command that is not there yet; sentences that only use the table as an example stay. #14 becomes the table's pull request | "How easy would it be to split this in to two PRs? One that is everything except the new table… then the second adds the table on top. This would give a clearer view of foundational changes and then table appraisal." Then: "Yes please, go for it." |
| 9 | **The pattern from PR #12 for a component's own values** (2026-12-23), replacing "no underscore" (decision 8 of section 4): a component's own values are private, `--_<thing>`, each read from a theme token that stays public and component-first, one per variant (sizes stay tokens, as they became). The theme sets nothing on a component's element, so a product's `@layer overrides` always wins; the button's colours become a token set per design for that. Every part has a `data-ui` name, child components' parts included. The layer order, `@layer component, overrides;`, is part of a product's setup (the README) and is also declared first in the theme. Made in two pull requests, one on #15's branch (the button and the docs), one on #14's (the table) | "let's update both our PRs so we go back to the --_ previx method as per that approach. Hard coded sizes can stay as tokens, that's a good direction. The tale added names for inner parts makes sense to keep." On the override: "our override pattern should work with our initial components here"; on tokens: "we retheme something from that global file or we can override for individual" |
| 6 | **`feature/react-first` is backed up to GitHub** (pushed 2026-12-16), though the pull request may come from a squashed copy. **When the work is finished, the branch is marked for clean-up** | "You can do a push of this branch so we have the data backed up too… Once we finish we should mark it for clean up" |

### 16.1 The supporting documentation, kept for after the code

- **For people using the table:** the table guide brought up to date, with the "Migration from
  the old kit" section its own format calls for; a guide to using the kit alongside V3, summed up
  from [the alongside notes](./alongside-v3.md) (what to import, adapting sort and selection,
  widths, deriving rows in render, icons); the schema, cells and DOM contract references checked
  against the final table; Storybook published as the documentation site; `llms.txt` for agents.
- **For people building the kit:** `approach.md`, the playbook, `storybook.md` and `CLAUDE.md`
  checked against the final state; this plan condensed into a page of current decisions, with
  the dated history kept as an archive.
- **The anatomy of a component** (Leonard, 2026-12-17: "each file that is required to make it,
  that includes the component, css, now this figma connect file, etc."): one page listing every
  file a component is made of, what each is for, which are shared with the vanilla kit, and
  which are optional, with the button as the worked example. As the kit stands, for
  `packages/<name>/`:
  - the package: `package.json`, `vite.config.ts`, `tsconfig.json` (which keeps stories, tests
    and Code Connect out of the build), and `src/index.ts`, what it exports; plus its re-export
    from `packages/ui-kit`
  - `src/<Name>.tsx`, the component's markup, and `src/<Name>.module.css`, its styles
    (`@layer component`, state in `data-*`, `data-ui` on every part); the CSS is shared
  - when it has them: `src/core/` (rules and calculations, shared), a hook holding its state
    (`use<Name>.ts`), and `src/examples/` (code a story needs)
  - `src/<Name>.stories.tsx`, its examples as settings, and `baselines/<story id>.txt`, what
    each story drew: the contract a port meets (both shared)
  - `src/<Name>.test.tsx`, only for what a recording cannot show
  - `src/<Name>.figma.ts`, its Code Connect template (checked with `pnpm typecheck:figma`,
    published with `pnpm figma:connect`)
  - its tokens in the theme: `packages/theme/src/components.css` (sizes) and
    `colors.aliases.css` (colours)
  - `docs/components/<name>/README.md`, its guide
  - outside this repository: the component and its variables in the UI Kit (v4 AIN) Figma
    library, and the vanilla kit's port.
- **For reviewers:** the pull request's description (how to run it, what to look at, what is
  out of scope) and the Storybook preview link.
- **For the project:** the table's task in Notion (TD-1177) updated.

### 16.2 The vanilla port so far: key points

Notes for when the porting workflow is taken up formally (Phase 3). The port itself is an
experiment (section 15).

- **What held:** copying the shared files unchanged, with a record of the commit they came from,
  a check that fails when a copy differs and a check that nothing shipped mentions React. The
  recorded files worked as the contract: all 42 stories passed in the vanilla kit with nothing
  re-recorded. The rules (`core/`) and their 99 tests ran there unchanged.
- **JSX with React's prop names kept the ports close to the React code.** The cells changed in
  their imports only. What it needed: context resolved from the outside in, real attribute types,
  and `true` / `false` written as words where React writes them (14.5).
- **Storybook was most of the work:** drawing a story, holding its state, playing the screen,
  writing the code under an example as JSX. Storybook reads the preview file without running it,
  and shows no prop types without a framework (14.4).
- **What the recordings do not hold** — keyboard, focus, timing — can drift between the kits
  unnoticed.
- **Keeping in step costs on every change.** Each change to the React kit since the port has
  touched shared files: the recorder's `fail` step and the thumbnail fallback, the `divider`
  setting (the vanilla table must pass it to its cells), and the stacking default. The vanilla
  kit falls behind on each and has to port before it can sync again. This is the case for an
  automated workflow, and the measure of one.
- **Faults found in one kit's packaging were in the other's too** (the `core` entry's layout,
  section 14 and the alongside notes, 1).
- **Changed since the port, for its next sync** (2026-12-17): the active row (`activeRowKey`). The
  shared core gives `getRowAttributes` an `active` hint (`data-active`, `aria-current`), the
  shared CSS styles it, and the new story `Active row` has its recorded file. The vanilla kit's
  renderer has to pass `active` for the row whose key is the active one, or that story fails
  there.

### 16.3 The button stays: ported from V3, with what we learned (2026-12-16)

Leonard: "I want to have a simple component in here to get us started, not just the table, so the
button makes most sense, including the refactor work we've done." The scaffold is replaced by a
port of the V3 kit's button (scorer-ui-kit, `main` at 3.1.1), brought to this kit's pattern.

**What V3 has.** Four components in styled-components, sized and coloured through `--button-*`
variables that classes switch (`button-design-*`, `button-size-*`):

| V3 | What it is | Used in a product |
|---|---|---|
| `Button` | `design` (primary, secondary, warning, `danger` deprecated for warning, text-only, outline), `size` (xsmall to large), `shadow`, `loading`, and `noPadding` for the composites below. A gradient sweeps on hover and an inner shadow animates when pressed | 74 times |
| `ButtonWithIcon` | `Button` plus an icon (a V3 icon name) in an area of its own, set off by a divider, on the left or right; `loading` swaps the icon for a spinner. Also `weight` and `isFullWidth` | 36, always with a position, never with weight, full width, shadow or loading |
| `ButtonWithLoading` | `Button` plus a spinner area that slides in on the left or right while loading | 18 |
| `IconButton` | An icon with no button around it (`color`, `hoverColor`) | none |

`SplitButton` (used once) and `IconButton` are other components, and stay out of this one.

**Brought to the pattern** (section 5, `CLAUDE.md`):

- **One `Button`.** The icon and the loading state are settings of the same element, not
  components of their own: `icon` (any React node, so no icon dependency, as in the table's
  cells), `iconPosition` (`start` / `end`, not left / right), `loading`, and `fullWidth`.
  `danger` maps to `warning`. `noPadding` was internal and goes. `weight` is unused and goes
  unless the designs need it.
- **Markup and state as the kit writes them:** a `<button>` with its native props passed through
  (`ref`, `aria-*`, handlers), `data-ui="button"`, state as `data-design`, `data-size`,
  `data-loading`, `data-icon-only`. A CSS module in `@layer component`.
- **Colours share V3's variables.** The theme sets `--button-background-color` and the rest under
  V3's own names, on the page's theme classes, so the new kit's values override V3's where both
  are loaded. Decided to keep it so (below).
- **The V3 look carried over** where the designs keep it: the icon in its own area with a divider,
  the drop shadow, the hover sweep and the pressed animation, using the theme's speed and easing
  tokens. Nothing on the page outside the button (V3's `button + button { margin-left }` goes:
  spacing belongs to what holds the buttons).
- **Improvements:** a visible focus ring (V3 removes the outline and draws none); `aria-busy`
  while loading; a warning in development for an icon-only button without `aria-label`;
  `type="button"` by default; the spinner in the icon's place, so a button with an icon does not
  change shape when it starts loading.
- **Stories and recordings** in the kit's form: `Default`, one example per thing that varies
  (designs, sizes, icon positions, loading, full width), scripted ones for pressing and starting to
  load. The guide gains a table mapping V3's props to these.

**Decided** (Leonard, 2026-12-16):

| | Decided | Leonard's words |
|---|---|---|
| 1 | **The suggestions and improvements above go ahead** | "the suggestions and improvements are good to go ahead with" |
| 2 | **Shared variables with V3 are fine.** One kit's values override the other's where both are loaded; products move from one to the other over time | "They can share the same variables, at some point we'd jump from using one them to the newest, so we can let it override" |
| 3 | **Button first, then Figma.** Port from V3's code, then list where it differs from the Figma component; Leonard chooses which side is brought into line | "Those should be in sync, so go with the button first and let me know any difference" |
| 4 | **The icon keeps its own area, with a divider** | "Keep it for now" |
| 5 | **Loading slides a spinner area in**, as `ButtonWithLoading` does, for a button with no icon | "Slide in is the pattern I believe, and if it's not there now, we should add it" |
| 6 | **V3's shadow, hover sweep and pressed animation are kept** | "Keep those" |
| 7 | **Code Connect next.** Once the button is in, work out Figma Code Connect between a component and the repository, as the pattern for the components that follow | "provide Figma code connect between a component and a repo. We should do this once our button is in" |

**The port beside Figma** (2026-12-16). The port matches V3 3.1 to the pixel in every static
state. Against the `Button` component in the Figma library (SCORER - UI Kit Library: one size,
states Default / Hover / Focus / Active / Disabled / Loading, themes Primary / Secondary / Danger
/ Text Only / Outline, a Shadow switch, an Icon switch, Loader left or right) it agrees on height
(32), radius (3), border (1px; 2px for Outline), label padding (8), font (Monorale, Figma's
"Raleway-v4020", SemiBold 14), the shadow (0 2 4 2), the loading area (Primary/A7, divider
Primary/A8, a 16px spinner). Where they differ, for Leonard to choose which side is brought into
line (an earlier reading had Figma with one size; its sizes are modes of variables, not
variants):

| | Figma | V3 code, and so the port |
|---|---|---|
| The icon's area | 30px: the icon with its own padding (`IconArea/hPadding`) either side | **Fixed to Figma** (2026-12-16). V3 used the label's padding: in apps with V3's `BaseStyles` (which V3 requires) its areas were 20, 20, 30, 32px, so only the small size was wrong; without `BaseStyles` the padding counted twice, 47px at the normal size, which is what the first side-by-side page showed |
| The label while loading | dims per theme: White/A11, Grey/10, White/10, Grey/8, Grey/10 | **Fixed to Figma** (2026-12-16). V3 set white for every design, so the grey button's label went white |
| The spinner's default side | right (Loader Right on) | V3: right; the port: start, from the cameras product's use |
| Sizes | four, as modes of the "Button Sizes" variables (XSmall, Small, Default, Large): heights 20, 24, 32, 40, as in code. One value differs: XSmall's label padding is 8, more than Small's 4 | XSmall's label padding is 4 |
| The red design | Danger | `warning` (V3 replaced `danger`) |
| Focus | one state with hover (Hover / Focus) | a focus ring of its own, new in the port |
| The icon's side | left only; no icon-only variant | start or end; icon only |
| Loading with an icon | not shown (the Loading variant has no icon area) | the spinner over the icon |

**What to bring into line** (Leonard, 2026-12-16):

| | Decided | Leonard's words |
|---|---|---|
| The spinner's default side | Left as it is: the start | "Leave as is" |
| XSmall's label padding | **Figma** is fixed, to the code's 4px (done 2026-12-16 in the new library's Button Sizes; the old library is unchanged) | "Figma fix" |
| The red design's name | Left: Danger in Figma, `warning` in code | "Leave" |
| Focus | **Figma** gains a focus state: off by default, drawn absolutely positioned, out of the auto layout, so it never changes the button's size or breaks a layout. The code's focus ring is already an outline, which takes no space, shown on keyboard focus only. Done 2026-12-16 in the new library: a `Focus ring` switch, measured to leave the button's size unchanged; the state once called "Hover / Focus" is now "Hover" | "Add a focus state please, off by default, and shouldn't affect the size of our button… absolutely position and out of the flow" |
| The icon at the end, icon only | Left for now | "Leave for now" |
| Loading with an icon | Nothing to do: they look the same | "I think they look the same, so nothing there" |

The two V3 bugs (the icon area, the loading label) are also fixed in the V3 kit itself:
https://github.com/future-standard/scorer-ui-kit/pull/752. Its icon areas measure 20, 28, 30,
32px with or without `BaseStyles`. Left in it on purpose: `ButtonWithLoading`'s loading area is
`2 × --button-h-padding + icon`, so 20px at the small size against `ButtonWithIcon`'s 28px (this
kit uses one width for both).

**The Button in the new Figma library** (2026-12-16). Leonard: "if we're going to do code
connect, the thing it's connecting to should live in there. Can you port that over?" So the
Button now lives in the UI Kit (v4 AIN) file, on its own page, ready for Code Connect, and the
old library's Button is left as it was. Its colours, gradients and shadows are copied from the
old variants, so they bind the same library variables; what changed is in the button's guide
(`docs/components/button/README.md`, "In Figma"). It waits for Leonard to publish the library.

Found in the old Button while porting it, and carried over as they were, for the design pass
that will deal with small differences later (Leonard, 2026-12-16: "Leave old button quirks for
now"):

| | In the old Button (and so in the port) | In code |
|---|---|---|
| Primary hover | `Primary/11` with a `Primary/12` border: light in the library's default Dark mode, dark navy in Light | `--primary-8` with a `--primary-a6` border, white label |
| Text Only | Danger's shadows, Danger's (red) spinner, and a reddish divider (`Aliases/Warning/A3`) in its Default state only | no shadow, the plain spinner |
| Loading borders | Secondary, Danger and Text Only lose their border while loading; Outline's turns `Grey/A6` | the design's own border |
| Spinner colours | track `Primary/10`, `Grey/10`, `Aliases/Warning/11`; arc `White/A11` | track `--primary-6`, `--grey-8`, `--warning-8`; arc white |
| The label's font | the new library's UI font, Noto Sans JP at weight 600 | `--font-ui` (Monorale first), weight 600 |

Fixed in the port, because they were broken rather than a design choice: the shadow colour of
nine variants pointed at a library variable that had been deleted (now `Shadows/Primary`,
`Grey` or `Danger` `/default`, by theme); Primary Loading's border was an unbound black (now
`Primary/9`); the left loader, hidden by default, used an older spinner with fixed colours (now
it mirrors the right one); the icon and loading areas were a fixed 30px at every size (now 20,
28, 30, 32, as in code, with the spinner 12, 12, 16, 16).
