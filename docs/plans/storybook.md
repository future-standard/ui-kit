# Storybook — Pattern and Requirements

Status: **Exploration (2026-12-11)** · Branch: `feature/table-framework-free-core-with-storybook`
(off `feature/table-framework-free-core`) · Not merged, nothing removed yet

The kit offers every component with no framework and with React. Today each component proves that
with files of our own invention: a cases file, a test file and a recorded baseline, plus an example
page in the dev app. This document sets out what Storybook has to do for us before we set it up
properly, and the pattern a component's stories follow. The branch tries the pattern on the three
buttons so the decision is made on working code.

The aim is **less to learn and fewer files per component**, in a workflow that agents will usually
drive but that an engineer can do by hand.

---

## 1. Requirements

A component's stories have to cover all of these. If Storybook cannot, the part it cannot do stays
as it is today.

| # | Requirement | Why |
|---|---|---|
| R1 | **One stories file per component lists every state**, and is the only place states are listed | Today states live in three places: the cases file, the dev app page and the test |
| R2 | **Each story shows the React component and the framework-free component**, from the same settings | Both are the product. An engineer changing `describe.tsx` must see both change |
| R3 | **Each story checks automatically that the two draw the same thing**, with no test code in the story | This is the kit's central promise; it must not depend on someone remembering to write a test |
| R4 | **Interactions are tested in both** (press, disabled, loading) | A renderer can draw the right markup and still wire a handler wrongly |
| R5 | **Tests run in a real browser, from the command line and in CI**, with `pnpm` | Today they run in a simulated browser |
| R6 | **A change to what a component draws is noticed**, even when both renderers change together | R3 alone would miss it. Today the recorded baseline catches it |
| R7 | **Works from source**: edit a file, see the story update, no build step in between | The manual workflow |
| R8 | **Nothing from Storybook ships to products**, and nothing is sent to an outside service | Development tooling only; some products must limit dependencies |
| R9 | **A page with no React at all still exists** | Storybook itself runs on React, so it cannot prove this. `apps/plain` stays |

Wanted, not required at first: accessibility checks per story, and Storybook as the place people
read how to use a component.

## 2. The pattern

One Storybook for the kit, on React and Vite, at the repository root. Stories sit beside the
component.

```
packages/button/src/
  describe.tsx          the button with no framework
  Button.tsx            the React component
  Button.stories.tsx    every state; both renderers; interactions
```

**A stories file says three things:**

1. The React component, as in any Storybook.
2. How to describe the same component with no framework from the same settings
   (`parameters.describe`, a few lines, written once per component).
3. One story per state. A story is only its settings; it carries no rendering code.

**The kit's Storybook setup does the rest, once, for every component:**

- A *decorator* draws each story twice: the React component, and beside it the framework-free
  description drawn by `@future-standard-ui/view/dom`. A toolbar switch shows one or both.
- An *after-each check* compares what the two drew, using the same comparison the tests use today
  (`@future-standard-ui/view/testing`). Every story is therefore a React-versus-plain test (R3).
- A story that needs an interaction adds a short `play` function. It acts on both drawings (R4).

**Running:** `pnpm storybook` to look, `pnpm test:stories` to run every story as a test in
Chromium (R5).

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

## 6. Findings from the buttons (2026-12-11)

Storybook 11.0.4 with its Vitest addon, on the three buttons. Stories: 16 for `Button`, 6 for
`IconButton`, 5 for `LoadingButton`. Open it with `pnpm storybook`; run the tests with
`pnpm test:stories`.

**Against the requirements**

| # | Result | Evidence |
|---|---|---|
| R1 | Met | One stories file per button lists every state; a story is only its settings |
| R2 | Met | Each story shows "React" and "No framework" side by side; a toolbar switch shows one or both |
| R3 | Met | 27 stories pass the automatic comparison. Checked by breaking it on purpose: adding one attribute in the React button failed all 16 `Button` stories with a diff naming the line |
| R4 | Met | `play` functions press both drawings: pressed, disabled and loading are tested in each renderer |
| R5 | Partly | 27 story tests run in Chromium in under 2 seconds with `pnpm test:stories`. Not yet part of `pnpm test` or CI |
| R6 | Open | Nothing here notices both renderers changing together. The existing baselines still do, because the existing tests are untouched |
| R7 | Met | Stories read the packages' source; editing `describe.tsx` updates both drawings with no build |
| R8 | Met, with a correction | Storybook reports usage to its makers by default. It is now switched off in `.storybook/main.ts`; one test run happened before that. No other service is involved |
| R9 | Unchanged | `apps/plain` is still the page with no React |

**What a stories file costs, per component**

| | Today: cases + test + baseline | Stories file |
|---|---|---|
| `button` | 59 + 141 + 82 = 282 lines | 84 |
| `icon-button` | 42 + 87 + 34 = 163 | 70 |
| `loading-button` | 36 + 93 + 35 = 164 | 57 |

The shared setup, written once for the kit, is 240 lines (`.storybook/` and `vitest.config.ts`).
Of each stories file, about ten lines are the `describe` setting that says how to build the
framework-free version from a story's settings; that is the only part an engineer would not
already know from Storybook.

**What it found that the existing tests could not**

Accessibility checks ran in the browser and reported colour contrast below the 4.5 to 1 standard
in the theme's button colours, in both renderers alike:

| Design | Text on background | Contrast |
|---|---|---|
| Primary | `#ffffff` on `#80b5ff` | 2.1 |
| Warning, Danger | `#ffffff` on `#d16565` | 3.64 |
| Secondary | `#5a6671` on `#8b8d98` | 1.77 |

Outline, text-only and the icon button pass. This is the design's colours, not the new code, so
the check is set to report rather than fail (`a11y: { test: 'todo' }` in `.storybook/preview.tsx`)
until the colours are decided.

**What it took to get running**

- Vite had to move from 8.0.0 to 8.4.2 across the repository: 8.0.0's dependency step crashes
  under Storybook. Everything else passes unchanged on 8.4.2 (234 existing tests).
- Development dependencies added at the root: `storybook`, `@storybook/react-vite`,
  `@storybook/addon-vitest`, `@storybook/addon-a11y`, `@vitest/browser`,
  `@vitest/browser-playwright`, `playwright`, and React for Storybook itself. Plus a 103 MB
  Chromium download per machine.
- Story files are type-checked separately (`pnpm typecheck:stories`), because they import the
  shared setup from outside their package.

**Not done yet**

- R6: decide how a change over time is noticed, then the cases, tests and baselines can go.
- Add the story tests to `pnpm test` and CI.
- The table. Its scenarios are the larger saving (a 900-line test kit) and the harder case:
  scripted interactions, and content supplied by the screen.
- Docs in Storybook; hiding Storybook's own "Get started" panel.
