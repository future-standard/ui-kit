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

## 6. Findings from the buttons

*(Filled in as the exploration runs: what worked, what did not, measured numbers.)*
