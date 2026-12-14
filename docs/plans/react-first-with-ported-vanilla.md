# React First, with a Ported Vanilla Kit — Plan

Status: **Proposed (2026-12-14), for review. Nothing built yet.** · Branch: `feature/react-first`
(off `feature/table-framework-free-core-with-storybook`) · Vanilla kit: a separate repository,
to begin as a local one beside this one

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
| Logic with nothing to draw: the table's schema, state, sorting, row model, validation; formatters | about 1,900 | **Copied**, with its tests |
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

- **State and logic live in plain TypeScript modules**, with no React in them. React binds to
  them with a hook. These modules are copied, never ported. The table already works this way.
- **A component file is markup and binding.**
- Stories hold settings, not hooks.

This keeps one rule from the pinned direction (logic outside React) and drops the other
(markup outside React). To decide (3.5a): keep this rule. Recommended. Without it, every stateful
component is ported in full each time, and that is where a port will go wrong.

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

## 5. Carrying it out

Each phase ends with a check that can be read off, and nothing moves on until it passes.

**Phase 0 — Pin and agree.** Push the pinned branch so it is safe. Agree the decisions in
section 6.

**Phase 1 — The React-only kit** (`feature/react-first`).
- `Button`, the table's parts and its cells become plain React components with their own markup.
- Removed from this repository: the description format and its renderers (`packages/view`),
  the plain-DOM table (`table-dom`), the `describe` files and `/core` entries, `apps/plain`.
- Kept: the table's logic, the CSS modules, the theme, the stories and their recorded output,
  Storybook as the documentation hub with its generated page, sidebar rules and guides.
- The Storybook setup loses everything that existed for two forms.
- **Done when:** all 36 recorded files are reproduced with no change, and lint, type-check,
  tests and build pass.

**Phase 2 — The vanilla kit, first pass** (a new local repository beside this one).
- Starts from the engine on the pinned branch, and the same tooling as here.
- A script copies the shared files and records which commit they came from.
- Components are ported from the React ones, as components that work as JSX tags.
- Its own Storybook, same stories, showing JSX; the page with no build step moves here.
- A porting guide is written from what the port needed.
- **Done when:** the same 36 recorded files pass unchanged, and nothing shipped mentions React.

**Phase 3 — Prove the port (go or no-go).** Three real changes made in React, each ported by
Claude run from the command line with only the change and the guide:
1. a new setting on the button;
2. a new cell;
3. something with state and keyboard behaviour of its own.

Recorded for each: did it pass unaided, how long, what it cost, what a person had to fix, what
the tests missed.
**Go when:** the first two pass unaided and the third needs only additions to the guide.

**Phase 4 — Automate.** The workflow in the vanilla repository, started by a merge here; the
copy script, the port, the checks, the pull request. Review by a person.
**Done when:** a run of merges here is ported with no hand edits.

**Phase 5 — Release and documentation.** Versions in step, published names, the two Storybooks
linked, and the approach documents rewritten for this direction.

## 6. Decisions needed before Phase 1

| # | Decision | Recommended |
|---|---|---|
| 1 | How the vanilla kit updates the page (3.1) | Descriptions and the small renderer that exists |
| 2 | React's prop names in vanilla JSX (3.2a) | Yes, so shared files are the same text |
| 3 | Logic stays in plain TypeScript modules here, copied not ported (3.5a) | Yes |
| 4 | Port after merge, or alongside the pull request (3.6a) | After merge, reviewed by a person, to begin with |
| 5 | The table as one package in this repository, now that the plain-DOM package goes | Yes, as its own step after Phase 1's check passes |

Can wait: where the port runs (our own CI or the hosted tasks), published names, automatic merge.
