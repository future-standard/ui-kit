# Storybook — Requirements, Decisions and Findings

Status: **In use for the button and the table (2026-12-11)** · Branch:
`feature/table-framework-free-core-with-storybook` (off `feature/table-framework-free-core`) ·
Not merged

Storybook is the kit's documentation hub. That was set out in
[AI Native UI Kit - Foundations](https://app.notion.com/p/325ab7b4368380788143e2161bc68c07)
(Stage 2, "Documentation & Developer Workflow"), before the kit offered every component with no
framework as well as with React. This document carries those requirements forward, adds what the
two-forms decision asks of the documentation, and records the decisions made and what building it
for the button and the table found.

**How it works, and how to write stories, is in [`docs/storybook.md`](../storybook.md).** This
document is the why.

The aim is **a consistent page per component that an engineer can copy from, less to learn, and
fewer places per component**, in a workflow agents will usually drive but an engineer can do by
hand.

---

## 1. Requirements

**From Foundations (Stage 2)**

| # | Requirement |
|---|---|
| F1 | **Two top-level categories: Components and Blocks.** No atoms, molecules or organisms. Storybook is the consumption interface, not the architecture diagram |
| F2 | **Every component page has the same six parts, in order:** installation command, import example, props table, variants, code snippets, composition examples |
| F3 | **Props table from the TypeScript types**, so the work goes into the types and their comments |
| F4 | **Copyable code for each example, shown with the rendered output** |
| F5 | **Stories stay in step with the source** (Foundations open question 5, "story generation approach") |

**Added by offering every component with React and with no framework**

| # | Requirement | Why |
|---|---|---|
| R1 | **One stories file per component lists every state**, and is the only place states are listed | Today states live in three places: the cases file, the dev app page and the test |
| R2 | **The page speaks either form.** The reader chooses React or no framework; the imports, the code for each example and the renderer that draws the examples all follow. One component is shown, not two | Both forms are the product. Seeing two identical buttons helps nobody; the code is what differs |
| R3 | **Each story checks automatically that the two forms draw the same thing**, with no test code in the story | The kit's central promise must not depend on someone remembering to write a test |
| R4 | **Interactions are tested in both** (press, disabled, loading) | A renderer can draw the right markup and still wire a handler wrongly |
| R5 | **Tests run in a real browser, from the command line and in CI**, with `pnpm` | Today they run in a simulated browser |
| R6 | **A change to what a component draws is noticed**, even when both forms change together | R3 alone would miss it. Today the recorded baseline catches it |
| R7 | **Works from source**: edit a file, see the page update, no build step in between | The manual workflow |
| R8 | **Nothing from Storybook ships to products**, and nothing is sent to an outside service | Development tooling only; some products must limit dependencies |
| R9 | **A page with no React at all still exists** | Storybook itself runs on React, so it cannot prove this. `apps/plain` stays |

## 2. The pattern, in short

One Storybook for the kit. A stories file sits beside its component and says three things: the
React component, the same component with no framework, and its stories, each of which is only
settings. The kit's setup in `.storybook/` does everything else for every component: the page,
the code under each example, drawing both forms, recording what was drawn and checking it.

The reference is [`docs/storybook.md`](../storybook.md).

**Foundations open question 5 (how stories stay in step with the source), answered:** hand-write
only the stories' settings; generate everything else. The props table is read from the types, the
page from one template, and the code from the settings the example is drawn from, so none of the
three can drift from the component.

## 3. Decisions

| # | Decision | Made | Why |
|---|---|---|---|
| D1 | **The page speaks one form at a time**, chosen by a switch. The two forms side by side are for the tests only | 2026-12-11, Leonard | An engineer does not need two identical buttons; the code is what differs |
| D2 | **One example per thing that varies**, not one per value | 2026-12-11, Leonard | One story per value read as overload: 16 entries for the button, most differing only in colour |
| D3 | **The sidebar holds Docs, Default, and one story per feature that changes what the component is made of.** Values of a setting are covered by a control | 2026-12-11, Leonard | Listing every example repeated the Docs page |
| D4 | **A large component is grouped by area.** The table has Default (a control per schema feature) and Columns, Rows, States, Responsive; its cells are a separate entry with a catalogue | 2026-12-11, Leonard | The table has about ten features and 16 cells: one story each would be the overload D2 removed |
| D5 | **Longer documents stay markdown in `docs/` and are shown in Storybook as pages** | 2026-12-11, Leonard, to be reviewed (see section 7) | One source that reads on GitHub, to an agent and in Storybook |
| D6 | **The tests of what a component draws live in Storybook.** The table's test kit and the button's cases were ported to stories and removed. What a story cannot say stays in the package | 2026-12-11, Leonard | Those tests were written before Storybook; one place per component |
| D7 | **A change over time is noticed by a recorded text file per story** (answers R6) | 2026-12-11, follows from D6 | No outside service (R8); the table's recordings already existed and moved across unchanged |
| D8 | **Stories kept only for the tests are tagged `test-only`**: out of the sidebar and the docs page, shown by the sidebar's filter | 2026-12-11 | A reader does not need them; an engineer debugging a failure wants to watch one run |
| D9 | **CSF 4** (`preview.meta()` / `meta.story()`) | 2026-12-11 | Storybook's current format; what new documentation and tooling assume |
| D10 | **Accessibility checks report and do not fail**, until the theme's colours pass | 2026-12-11 | The failures are the design's colours (section 5), not the code |

## 4. Where the requirements stand

| # | Result | Evidence |
|---|---|---|
| F1 | Met for Components | `Button`, `Table` and `Table cells` sit under Components. No Blocks exist yet |
| F2 | Met | Each Docs page has installation, import, props, examples with code, and "Used together" where a composition story exists. The page is one shared template |
| F3 | Met | The props tables are read from the components' types and comments: 5 props for the button, 27 for the table |
| F4 | Met | Every example has its code under it with a copy button. A table's schema is written out in full above the component |
| F5 | Met, as answered above | No page text, props table or snippet is hand-written, except where a component is not one package (the table says what to install and import) |
| R1 | Met | One stories file per component; a story is only its settings. The button's cases file and the table's scenario list are gone |
| R2 | Met | The switch at the top of a page (and on the toolbar) changes imports, code and renderer together |
| R3 | Met | Every story passes the automatic comparison. Checked by breaking it on purpose: one extra attribute in the React button failed every button story with a diff naming the line |
| R4 | Met | Presses and clicks run in both forms: the button's `play` functions, and the table's scripted steps, which also record each callback fired |
| R5 | Met locally; CI written | 36 stories run in Chromium in about 3 seconds with `pnpm test:stories`. A CI job for them is in `.github/workflows/ci.yml`; it has not run yet, because the branch has not been pushed |
| R6 | Met | Each story's recording is compared with its file. Checked by changing one recorded line: that story failed. In CI a missing file fails too |
| R7 | Met | Stories read the packages' source; editing a component updates the page with no build |
| R8 | Met, with a correction | Storybook reports usage to its makers by default. It is switched off in `.storybook/main.ts`; one test run happened before that. Examples fetch nothing: pictures are inline |
| R9 | Unchanged | `apps/plain` is still the page with no React |

## 5. Findings from the button (2026-12-11)

Storybook 11.0.4 with its docs, Vitest and accessibility addons. The exploration began with
three components (`Button`, `IconButton`, `LoadingButton`) and one story per value; both turned
out to be the wrong grain and were corrected on the evidence (D2, D3). The three components were
one button with two optional extras and were merged; the evidence is in
`docs/components/button/README.md`.

**What it found that the earlier tests could not.** Accessibility checks ran in the browser and
reported colour contrast below the 4.5 to 1 standard in the theme's button colours, in both
forms alike (measured when the button still had a `danger` design, which shared `warning`'s
colours and has since been dropped):

| Design | Text on background | Contrast |
|---|---|---|
| Primary | `#ffffff` on `#80b5ff` | 2.1 |
| Warning | `#ffffff` on `#d16565` | 3.64 |
| Secondary | `#5a6671` on `#8b8d98` | 1.77 |

Outline and text-only pass. This is the design's colours, not the code, so the check is set to
report rather than fail (`a11y: { test: 'todo' }` in `.storybook/preview.tsx`) until the colours
are decided.

**What it took to get running**

- Vite had to move from 8.0.0 to 8.4.2 across the repository: 8.0.0's dependency step crashes
  under Storybook.
- Development dependencies added at the root: `storybook`, `@storybook/react-vite`,
  `@storybook/addon-docs`, `@storybook/addon-vitest`, `@storybook/addon-a11y`, `react-docgen`,
  `@vitest/browser`, `@vitest/browser-playwright`, `playwright`, and React for Storybook itself.
  Plus a 103 MB Chromium download per machine.
- Story files are type-checked separately (`pnpm typecheck:stories`), because they import the
  shared setup from outside their package.

## 6. Findings from the table (2026-12-11)

The table was the harder case: it keeps state, a screen supplies some of its content, its tests
were scripted interactions, and it is several packages.

**The port lost nothing.** The table's 13 scenarios became stories with the same steps. Their 13
recorded files, made in a simulated browser by the old test kit, moved beside the stories with no
change, and both forms reproduce every one in Chromium. (One was recorded again afterwards, on
purpose: its two pictures became inline so that no story fetches anything. Four lines changed.)

**What the shared setup had to learn**, each written once for any later component:

| Need | Answer |
|---|---|
| A component that keeps state has no description to hand over | `parameters.plain.mount`: it is mounted into an element and given new settings |
| Scripted interactions, and the callbacks they fire | `play: steps([...])`: each step is run in each form and recorded |
| New data or state arriving while a story runs | An `update` step |
| Controls that are not props (a schema feature) | `parameters.toProps` |
| A component that responds to its container's width | `parameters.widths` |
| Code for objects and arrays, not only flat props | The snippet writer lays values out as the formatter would, and writes a long one once as a constant |
| A component that is not one package | `parameters.kit.install` and `imports` |

**What was removed, and what replaced it**

| Removed | Lines | Now |
|---|---|---|
| `packages/table-testkit` (scenarios, a runner, two mount adapters) | 932 | 12 stories in `Table.stories.tsx`, 1 in `TableCells.stories.tsx` |
| `packages/table/src/responsive.test.tsx` | 150 | The same stories: every attribute it asserted is in a recording |
| Most of `DataTable.test.tsx` | 262 to 89 | What is left is React's own: nodes as content, state held in React, root props |
| The button's cases file and the drawn-output half of its tests | 82, and 197 to 111 | Stories; one `test-only` story for the combinations the examples do not show |

The stories that replaced them are not shorter: the table's two stories files and their shared
data are about 1,500 lines, and the shared setup grew from about 620 lines to about 1,150. The
gain is not line count. It is that a component's examples, its documentation and its tests are
one list in one place, checked in both forms in a real browser, with no harness to maintain per
component.

**Smaller things it turned up**

- The cells' source files relied on a package-wide setting to read their JSX as descriptions.
  Read from source by Storybook they would have been read as React. Each file now says so on its
  first line, like every other framework-free file. The built files are byte for byte the same.
- Storybook 11 takes the sidebar's order from `storySorts` in `main.ts`, not from the preview
  file.
- Storybook's test plugin turns off writing files from the browser. Recording needs it, so it is
  switched on in `vitest.config.ts` for a run on a developer's machine and left off in CI.

## 7. To review

Two decisions were made to get the table in and were marked for review before this direction is
taken to the main branch.

**Where the longer documents live, and where they show (D5).** Today: markdown in
`docs/components/<name>/`, shown in Storybook under a third sidebar section, **Guides**, and
linked from the component's Docs page. Alternatives:

| Option | For | Against |
|---|---|---|
| As now: `docs/`, shown under Guides | Component entries stay short; one place for all prose | A third section beside Components and Blocks |
| Shown under the component (Table: Docs, Guide, Schema, …) | Everything about a component in one place | Nine entries under Table |
| Markdown beside the component (`packages/table/docs/`) | Travels with the package | `docs/` stops being the one place to read |

**Whether the table should be one package (asked 2026-12-11; Leonard leans to one).** The button
is one package with two entries: `@future-standard-ui/button` for React and `…/button/core` for
no framework. The table is four (`table-core`, `table-cells`, `table-dom`, `table`), plus the
`tables` meta-package that bundles three of them. What Storybook showed:

- The table's pages have to state their own install and import lines, because the convention
  every other page uses does not hold. That is the only place the setup needed a per-component
  exception.
- A table is almost never used without its cells, and the React table already depends on the
  core. The split serves the build, not a user.
- As one package it would read like the button: `@future-standard-ui/table` (React),
  `…/table/core` (no framework, with `mountTable`), `…/table/cells`, `…/table/styles.css`.
- Against merging now: it is a restructure of published names, and the two shared reports
  describe four packages.

Recommendation: merge, as its own step, after the tech lead's decision on framework-free source.

## 8. Costs to weigh

- Development dependencies: Storybook, its Vitest addon, Playwright and a Chromium download.
  None ship to products.
- Story tests start a browser, and need Chromium installed on the machine and in CI.
- Storybook has a major release about once a year, and the shared setup uses some of its
  internals (the docs blocks, the channel for the React / No framework switch), so an upgrade
  may need changes there.
- Storybook runs on React. It shows that the framework-free component draws the same thing; it
  does not show a page with no React (R9).
- The recordings are markup, not pixels: a change that is only CSS is not noticed.

## 9. Not done yet

- `packages/table-cells/src/cells.test.tsx` still checks drawn output through the React table
  with data of its own. Move those checks to the cells' stories.
- Blocks (F1): none exist. The first candidate is the table with its filters.
- The colours that fail the contrast check (section 5), then make accessibility fail a story.
- The example pages in `apps/dev`: decided 2026-12-14, on `feature/react-first`. They are
  removed; what they showed is in Storybook
  ([what was carried over](./react-first-with-ported-vanilla.md)).
- The rest of Foundations Stage 2: `llms.txt`, per-component agent files, a registry, MCP.
  Storybook has agent-facing features of its own that should be looked at before building these.
- Hiding Storybook's own "Get started" panel; a published, static copy of the Storybook.
- Safari and Firefox.
