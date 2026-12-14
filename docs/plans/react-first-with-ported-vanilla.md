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

**Documents that still describe the pinned direction, left as they are for now:** the playbook's
section 6 ("two thin renderers over one description"), the table's DOM contract where it
explains writing a renderer, the table guide's "Without React" section,
`docs/plans/storybook.md` and `docs/plans/table-framework-free-core.md` (both are records of
that work), `docs/META_PACKAGES.md`, and the two PDF reports. If this direction is adopted they
are rewritten in Phase 3's documentation step; if not, nothing has been lost.

**For Phase 2, things this phase settled**

- The vanilla kit's package and import shape mirrors this one: `…/button`, `…/table`,
  `…/table/core`, `…/theme`.
- What is copied: `packages/*/src/core/`, the `*.module.css` files, the theme's CSS,
  `*.stories.tsx` with `stories.shared.tsx`, `packages/*/baselines/`, and from `.storybook/`
  the recording and serialising code.
- What is ported: `Button.tsx`, `Table.tsx`, `DataTable.tsx`, `cells/*.tsx`. `useTable.ts` and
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
