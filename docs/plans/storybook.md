# Storybook — Pattern and Requirements

Status: **Exploration (2026-12-11)** · Branch: `feature/table-framework-free-core-with-storybook`
(off `feature/table-framework-free-core`) · Not merged, nothing removed yet

Storybook is the kit's documentation hub. That was set out in
[AI Native UI Kit - Foundations](https://app.notion.com/p/325ab7b4368380788143e2161bc68c07)
(Stage 2, "Documentation & Developer Workflow"), before the kit offered every component with no
framework as well as with React. This document carries those requirements forward, adds what the
two-forms decision asks of the documentation, and records what trying it on the button found. Storybook was held back while the core decisions were open; it is the documentation phase
of that plan.

The aim is **a consistent page per component that an engineer can copy from, less to learn, and
fewer files per component**, in a workflow agents will usually drive but an engineer can do by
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

## 2. The pattern

One Storybook for the kit, on React and Vite, at the repository root. Stories sit beside the
component, under **Components** (or **Blocks** for composed patterns).

```
packages/button/src/
  describe.tsx          the button with no framework
  Button.tsx            the React component
  Button.stories.tsx    every state, one story each
```

**A stories file says three things, and nothing else:**

1. The React component, as in any Storybook.
2. How to build the same component with no framework from a story's settings
   (`parameters.plain`: the `describe…` function and how the settings map to its arguments).
   Written once per component, about ten lines.
3. Its stories. A story is only its settings, and there are three kinds:
   - **An example per thing that varies**, not per value: one "Designs" example showing every
     design side by side, one "Sizes", one "States" (`parameters.each`, a list of settings laid
     over the story's own). These are what the docs page shows. Every value in the list is still
     drawn in both forms and compared, so one example documents and tests a whole axis.
   - **Behaviours**, tagged `!autodocs`: states that matter to the tests but not to a reader
     (pressing calls `onClick`, an extra class is kept). They run and are compared, off the page.
   - **Compositions**, tagged `composition`: the component used with others. Shown under
     "Used together".

   The rule for the page: a reader should see each thing that varies once. A page listing one
   entry per value reads as overload, and most of those entries differ only in colour.

**The kit's Storybook setup does the rest, once, for every component** (`.storybook/`):

| File | Does |
|---|---|
| `DocsPage.tsx` | The page every component gets, in the six parts of F2, with a **React / No framework** switch. Nothing on it is written per component: it comes from the types and comments, the stories, and the package conventions (`packages/button` installs as `@future-standard-ui/button`; its framework-free form is `…/button/core`) |
| `snippets.ts` | The code under each example, written from the story's own settings in whichever form is being shown. `<Button design='danger'>Delete</Button>` or `createRoot(element).render(describeButton({ design: 'danger' }, 'Delete'));`. Changing a control changes the code |
| `renderers.tsx` | Draws every story with React and with the plain-DOM renderer. Only the chosen one is shown. After every story it compares what the two drew and fails the story if they differ (R3) |

**Running:** `pnpm storybook` to read and try, `pnpm test:stories` to run every story as a test in
Chromium (R5). In tests both forms are shown, so a `play` function presses both (R4).

**Foundations open question 5 (how stories stay in step with the source), proposed answer:**
hand-write only the stories' settings; generate everything else. The props table is read from the
types, the page from one template, and the code from the settings the example is drawn from, so
none of the three can drift from the component.

## 3. What it would replace, and what stays

| Today | With the pattern |
|---|---|
| `*.cases.ts` (states as data) | Stories |
| `*.test.tsx` (draw both, compare, press) | The automatic check, plus `play` functions |
| `baselines/*.txt` | Open, see R6 below |
| Example pages in `apps/dev` | Storybook |
| `table-testkit` (scenarios, two mount adapters, a runner) | Stories with `play` functions, if the buttons prove the pattern |

Stays as plain Vitest: logic with nothing to draw (`table-core`), the renderers' own tests
(`view`), formatters. Stays as it is: `apps/plain` (R9).

Nothing is removed on this branch until the pattern is agreed. The existing tests keep running
beside the stories.

## 4. Decisions to make

| Decision | Options | Leaning |
|---|---|---|
| **R6: noticing a change over time** | Keep the text baselines, recorded per story · screenshots kept in the repository · a hosted screenshot service | Text baselines first: no outside service (R8), and they already exist |
| **Story format** | CSF 4 (`preview.meta()` / `meta.story()`, Storybook's current format) · CSF 3 (`Meta` / `StoryObj`) | CSF 4: it is what new documentation and tooling assume |
| **Accessibility checks** | Fail the test · warn only · off | Fail, once the existing components pass |
| **Docs in Storybook** | Add the docs addon now · later | Later; `docs/components/` stays the reference until the pattern settles |
| **Where the table's scenarios go** | Move to stories · keep the test kit | Decide after the buttons |

## 5. Costs to weigh

- Development dependencies: Storybook, its Vitest addon, Playwright and a Chromium download.
  None ship to products.
- Story tests start a browser, so they are slower than today's tests.
- Storybook has a major release about once a year; the `add-storybook` branch is already a major
  version behind (10, now 11).
- Storybook runs on React. It shows that the framework-free component draws the same thing; it
  does not show a page with no React (R9).

## 6. Findings from the button (2026-12-11)

Storybook 11.0.4 with its docs, Vitest and accessibility addons, on the button. The exploration
began with three components (`Button`, `IconButton`, `LoadingButton`) and one story per value;
both turned out to be the wrong grain, and each was corrected on the evidence:

- **One story per value read as overload** (16 entries for `Button`, most differing only in
  colour). Now an example shows every value of one thing that varies.
- **Listing every example in the sidebar repeated the Docs page.** Now the sidebar holds a
  component's Docs page, its default story, and one story per feature that changes what the
  component is made of (for the button: with an icon, loading). Values of a setting, such as
  designs and sizes, are covered by a control and stay on the Docs page only.
- **Three button components were one button with two optional extras.** They were merged; the
  evidence is in `docs/components/button/README.md`.

`Button` now has 9 stories: its default, four examples on the Docs page (designs, sizes, with an
icon, loading) and four behaviours kept for the tests.

**Against the requirements**

| # | Result | Evidence |
|---|---|---|
| F1 | Met for Components | `Button` sits under Components. No Blocks exist yet |
| F2 | Met | The Docs page has installation, import, props, examples with code, and "Used together" where a composition story exists. The page is one shared template |
| F3 | Met | The props table shows `design`, `size`, `icon`, `iconPosition` and `loading` with the comments from the button's types |
| F4 | Met | Every example has its code under it with a copy button |
| F5 | Met, as proposed above | No page text, props table or snippet is hand-written. The one exception is the code for a composition story |
| R1 | Met | One stories file; a story is only its settings. The page shows a default and four examples: designs, sizes, with an icon, loading |
| R2 | Met | The switch at the top of a page (and on the toolbar) changes imports, code and renderer together; one component is shown |
| R3 | Met | Every story passes the automatic comparison, and an example with several values compares all of them. Checked by breaking it on purpose: one extra attribute in the React button failed every `Button` story with a diff naming the line |
| R4 | Met | `play` functions press both forms in tests: pressed, disabled and loading |
| R5 | Partly | 9 story tests run in Chromium in about 2 seconds with `pnpm test:stories`. Not yet part of `pnpm test` or CI |
| R6 | Open | Nothing here notices both forms changing together. The existing baselines still do, because the existing tests are untouched |
| R7 | Met | Stories read the packages' source; editing `describe.tsx` updates the page with no build |
| R8 | Met, with a correction | Storybook reports usage to its makers by default. It is now switched off in `.storybook/main.ts`; one test run happened before that. No other service is involved |
| R9 | Unchanged | `apps/plain` is still the page with no React |

**What a stories file costs**

The button's stories file is 183 lines, against 390 for today's cases, test and baseline files
together. The shared setup, written once for the kit, is about 620 lines (`.storybook/` and
`vitest.config.ts`).

**What it found that the existing tests could not**

Accessibility checks ran in the browser and reported colour contrast below the 4.5 to 1 standard
in the theme's button colours, in both forms alike (measured when the button still had a
`danger` design, which shared `warning`'s colours and has since been dropped):

| Design | Text on background | Contrast |
|---|---|---|
| Primary | `#ffffff` on `#80b5ff` | 2.1 |
| Warning | `#ffffff` on `#d16565` | 3.64 |
| Secondary | `#5a6671` on `#8b8d98` | 1.77 |

Outline and text-only pass. This is the design's colours, not the new code, so
the check is set to report rather than fail (`a11y: { test: 'todo' }` in `.storybook/preview.tsx`)
until the colours are decided.

**What it took to get running**

- Vite had to move from 8.0.0 to 8.4.2 across the repository: 8.0.0's dependency step crashes
  under Storybook. Everything else passes unchanged on 8.4.2 (234 existing tests).
- Development dependencies added at the root: `storybook`, `@storybook/react-vite`,
  `@storybook/addon-docs`, `@storybook/addon-vitest`, `@storybook/addon-a11y`, `react-docgen`,
  `@vitest/browser`, `@vitest/browser-playwright`, `playwright`, and React for Storybook itself.
  Plus a 103 MB Chromium download per machine.
- Story files are type-checked separately (`pnpm typecheck:stories`), because they import the
  shared setup from outside their package.

**Not done yet**

- R6: decide how a change over time is noticed, then the cases, tests and baselines can go.
- Add the story tests to `pnpm test` and CI.
- Blocks (F1): none exist. The first candidate is the table with its filters.
- The table. Its scenarios are the larger saving (a 900-line test kit) and the harder case:
  scripted interactions, and content supplied by the screen.
- The rest of Foundations Stage 2: `llms.txt`, per-component agent files, a registry, MCP.
  Storybook has agent-facing features of its own that should be looked at before building these.
- Hiding Storybook's own "Get started" panel; a published, static copy of the Storybook.
