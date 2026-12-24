# Playbook — Building a Component

Status: **v1 — formed while building the table** ([plan](../plans/table.md)). This is the
process every component follows, for humans and agents alike. It will keep changing; when it does,
change it here and date the lesson that caused it.

The goal is one loop: **research → decide → design the API → write the rules → build the React
component → style → exemplify → test → document → connect to Figma → release.** A component is done when every step
has an artefact.

---

## 0. Research before code

Do this before touching a file. Write findings down; they justify decisions later.

- **Read the spec** (Notion feature page) and the **strategy docs** (Foundations, Pitch, CSS pattern).
- **Read the old implementation** (`../scorer-ui-kit`): props, types, features, and especially
  hacks, TODOs and `biome-ignore` comments. They are the debt list.
- **Read real usage** (a product that uses the V3 kit): every call site, what cell/content kinds are actually used,
  what consumers fake or override (`nth-child` selectors, `key=` remounts, wrapper components).
  Real usage beats the spec when they disagree.
- **Check for hidden work**: remote branches, draft PRs, stale scaffolds.
- **Ask the strategic questions** as a short list with a recommended answer each. Record the
  answers as locked decisions with a one-line *why*.

Table example: 12 call sites in one product, 13 distinct cell kinds, 3 screens remounting the table
to work around mount-time state. Those three facts shaped the whole API.

## 1. Write the plan as a repo document

`docs/plans/<component>.md` with: locked decisions (table with *why*), research summary and its
design consequences, architecture, first-draft API/schema, phases with exit criteria, out-of-scope,
and open decisions with a recommendation and the phase that resolves them. Update it as you go; it
is the changelog of thinking.

## 2. Check co-existence and clashes

The new kit runs alongside the old one. Before naming anything:

- Grep the old kit for the CSS variable prefix you intend to use (`--table-*`). New component
  aliases must be names the old kit does not define. Shared *scale* tokens are fine.
- Remember unlayered CSS beats `@layer component`, and the theme's stylesheet is unlayered. So
  the theme never sets a value on a component's element (no `[data-design]` rules): it defines
  tokens, and the component reads them into its own `--_` values. Set every property your
  module relies on explicitly on your own elements.
- No global JS state; registries are instance-scoped.
- Nothing the kit ships may reach outside its own parts. The alongside test found the theme
  doing it three ways: `color-scheme` on the product's own `light-theme` / `dark-theme` classes
  (the menu logo went white in dark mode), its own `@font-face` for a family the product also
  declares (V3's text moved by a pixel or two), and page-wide `body` rules. A product next to V3
  imports the theme's tokens only ([the notes](../plans/alongside-v3.md), 2–5).

## 3. Housekeeping (Phase 0)

- Branch from the branch that carries the pattern you depend on (here `feature/css-pattern`),
  merge `main` early.
- Test runner in place before writing logic. Tests are the spec for headless code.
- Commit the plan first so the first code commit is clean.

## 4. Design the API schema-first

- **Start from the data the consumer already has**, not from the DOM. The schema names the
  fields (`accessor` paths) and the intent (`cell.type`, `emphasis`, `align`); the renderer owns the
  markup.
- **Everything in the schema must survive `JSON.stringify`.** String accessors, type names, CSS
  lengths. If you need a function, it belongs in runtime options (a registry, `accessors`,
  `comparators`), never in the schema. Test this: `JSON.parse(JSON.stringify(schema))` must equal
  the schema.
- **Key by id, never by index.** Every column has an `id`; every row resolves a `rowKey`. Positional
  coupling was the single largest source of bugs in the old kit.
- **Controlled-first.** Every state slice can be owned by the consumer (`state.x` + `onXChange`) or
  left to the component. Never copy props into state at mount and forget them.
- **Model state as small, replaceable slices** (`sorting`, `rowSelection`, `expanded`, …), each a
  plain JSON value, so they can be persisted and shared with sibling components later.
- **Write the schema reference (`docs/components/<name>/schema.md`) as you design**, with defaults
  and the runtime-only options listed separately. Validate the schema at runtime with issues that
  name the exact path.

## 5. Write the rules as plain functions (`src/core/`)

What a component decides and works out is written as plain functions, in the package's
`src/core/` folder: what the next sort is after a click, what "select all" means, building the
rows, formatting a value, validating a schema. `packages/table/src/core/` is the example.

- **No React and no CSS imports there.** `pnpm run check` fails on one. This folder is copied,
  unchanged, to the vanilla kit, so a rule written here is written once for both kits.
- **No state there either.** A function takes what it needs and returns the answer. The React
  hook holds the state (section 6).
- **The test: could it be checked by calling a function and looking at what comes back?** Then it
  belongs here, even when it starts life inside a component (a thumbnail's size from its options
  did, and moved).
- **Never mutate consumer data.** Sorting returns copies. Test it with a JSON snapshot.
- **The DOM contract lives here.** The functions that give each part its `data-ui`, `data-*` and
  `aria-*` attributes sit beside the rules, so the markup a product may rely on is defined in one
  place. Document it in `docs/components/<name>/dom-contract.md`.
- **Tests are the spec.** One test file per module, with fixtures shaped like real consumer data
  (`*.fixtures.ts`, excluded from declaration emit). They need no browser and are copied to the
  vanilla kit with the functions.
- **Exit criteria:** `pnpm check`, `typecheck`, `test`, `build` green; schema and DOM contract
  docs written; changeset added.

## 6. Build the React component

- **Start from the button.** `packages/button` is the smallest complete example: `Button.tsx`
  with its own markup, `Button.module.css` beside it, and `Button.stories.tsx`. See
  `docs/components/button/README.md`.
- **Ordinary React.** A component is a `.tsx` file with its own markup and its native element's
  props passed through (`className`, `ref`, `aria-*`, handlers).
- **State is held by React, in a hook.** `useTable` keeps each part of the table's state with
  `useState`, lets the screen control any part by passing it in `state`, works out the rows and
  columns with `useMemo`, and returns plain values and actions (`table.rows`, `table.toggleSort`).
  The rules it applies are the functions in `core/`. No store of our own, no object that outlives
  a render.
- **One write path.** Every state change goes through one function in the hook, which reports
  the change to the screen and keeps it only when the screen does not control that part. That is
  where controlled and uncontrolled behaviour live, once.
- **What the hook returns behaves like any React value.** It is a new object when the component
  would draw differently, and only then, so it works under `memo`, dependency arrays and the
  React Compiler.
- **Two tiers for a large component.** A ready-made component for the common case (`DataTable`)
  built entirely from parts a screen can rearrange (`Table.Root` … `Table.Cell`). Every part
  draws its usual content when given no children, and accepts its native element's props.
- **Record before you rewrite.** Before changing how an existing component is built, make sure
  its stories cover it and commit their recorded files. The rewrite is right when every file is
  reproduced without re-recording (`docs/storybook.md`, section 7).

## 7. Style on the CSS-modules pattern

- One module, `@layer component`, states as data attributes, colour only via theme tokens you
  add to `packages/theme/src/colors.aliases.css` (checked against the old kit). A product
  overrides in `@layer overrides`, which it declares after `component` (see the README).
- A `data-ui` name on every part, the parts inside it included: a product's styles and a port's
  tests find parts by these names, never by the hashed class.
- **Custom properties: a component's own values are `--_<thing>`; the theme's tokens are named
  component-first.** The pattern from PR #12:
  - **A component's own values are private, `--_<thing>`** (`--_height`, `--_row-height`,
    `--_background-color`): set on the component's root, or on the part that owns them, and
    read only inside the component. A component sets every `--_` value it reads, so one placed
    inside another never takes the outer one's.
  - **A value a product may want to change is a token in the theme**, public and named
    component-first (`packages/theme/src/`: `components.css` for sizes, `colors.aliases.css` for
    colour): `--button-normal-height`, `--button-secondary-background-color`.
  - **Where a value depends on a variant** (a size, a design, a density, an appearance), the theme
    has one token per variant, `--<component>-<variant>-<thing>`, and the component's own value
    reads the standard variant's token, then switches by attribute:
    `--_height: var(--button-normal-height);` and
    `&[data-size="small"] { --_height: var(--button-small-height); }`;
    `--_background-color: var(--button-primary-background-color);` and
    `&[data-design="secondary"] { --_background-color: var(--button-secondary-background-color); }`.
  - **The theme never sets a value on a component's own element** (no `[data-design]` rules in
    the theme): its stylesheet is not in a layer, so such a rule would beat a product's
    `@layer overrides`.
  - **Retheming goes through the tokens** (every instance); **changing one instance sets its own
    values** (`--_<thing>`), or a token, on it in `@layer overrides`.
  - **A value that belongs to one instance** (a table's maximum height, a pinned column's
    offset) is set by the component on that element, as one of its own: `--_max-height`.
- **Container queries for responsiveness**, named breakpoints fixed in the module (they cannot read
  custom properties). Emit the breakpoint on the element (`data-visible-from`) and hide in CSS, so
  the DOM is identical at every width and no script runs on resize. Where a whole layout depends
  on a breakpoint a schema chooses (the table's stacked cards), write one short rule per
  breakpoint that only sets a mark (`--_stacked: true`) and write the layout once, under a
  style query for the mark. Do not copy the layout per breakpoint.
- Set every property your own anchors / buttons / inputs rely on; unlayered old-kit CSS beats
  this layer.
- Use `:nth-child(even of .row)` style selectors so interleaved rows (drawers, group rows) don't
  break rhythm.
- **Look at it.** Open the story in Storybook and screenshot with the browser tools at two widths
  and both themes before calling a phase done. Two of the three real bugs in Phase 2 were only visible.

## 8. Examples

- **Stories first** (`docs/storybook.md`). A component's stories are its examples, its docs page
  and the tests of what it draws. Write `Default`, then one example per thing that varies, then
  one story per feature that changes what the component is made of. Name the story for the
  feature it shows (`Pinned columns`, `Expandable rows`), not for an area of the component
  (`Columns`, `Rows`).
- **Storybook is the only place examples live.** There is no separate example app. Every story
  has an address of its own for screenshots and reviews.
- What the screen around the component does (a server that sorts the rows) is played by
  Storybook, with `parameters.respond`: no back end has to run (`docs/storybook.md`, section 5).
- An example that needs code of its own (the table's parts composed by hand) is a small
  component in the package's `src/examples/` folder; its story is still only settings.
- Mock data shaped like the real consumer's rows, including nulls and nested objects.

## 9. Document

Write docs *as you build*, not after. Each component owns `docs/components/<name>/`:

- **`README.md` — the guide**, in one fixed order: installation, import, usage (the common case
  first, then the real consumer pattern), feature sections, props table, primitives, overrides,
  accessibility, known limits, migration from the old kit. The table guide is the template.
- **`schema.md`** when the component is schema-driven: every property with type, default and
  notes, then the runtime-only options separately, then validation behaviour.
- **`dom-contract.md`** for anything with a non-trivial DOM: parts, attributes, custom
  properties, and a "writing a renderer" recipe.
- Feature-specific references as needed (`cells.md`).
- Update `docs/README.md` (the index) and `CLAUDE.md`/`README.md` package lists.

Rules of thumb: one sentence beats a paragraph; a table beats a list of sentences; every code
sample must be something the examples actually run.

The component's page in Storybook is generated: installation, import, props (from the types and
their comments, so write those well) and the examples with their code. These markdown documents
are for what does not fit that page, and are shown in Storybook under Guides by adding a few
lines to `.storybook/guides/` (`docs/storybook.md`, section 8).

## 10. Figma and Code Connect

Definition of done includes the Figma side (see the plan's Figma track):

1. Variables first: the old library's colour variables are reused; spacing, radius, type and
   component tokens are created fresh from the theme files.
2. Components mirror the schema-facing props as variant properties (density, zebra, selection,
   emphasis, align, pinned, sortable, expanded, status, stacked).
3. Code Connect (`*.figma.tsx` next to the component) maps those properties to props.
4. Annotations for usage guidance; Blocks for composed patterns (a list page).

Direction is code → Figma; Code Connect is the link back.

## 11. Try it in a product

Before a release, swap the component into real screens of a product that keeps the V3 kit, and
work in cycles until a pass finds nothing new. The table's first run is written up in
[Using the kit alongside the V3 kit](../plans/alongside-v3.md).

- **The product as it is, with only the component changed.** Its usual back end, a real
  sign-in, every other view untouched. No sample data, stand-in users or blocked requests: they
  change what is being judged.
- **Prove nothing else moved.** Compare the computed style and position of every element outside
  the component with the same screen without the kit, in light and dark.
- **One cycle:** note what was found (cause, what the test did, the action) → fix it in the kit,
  with a story and its recording when it changes what is drawn → pack the package (`pnpm pack`)
  and install it in the product's branch → check the screens again → note the result.
- **Before blaming the component, measure.** A flash on load turned out to be the screen's own
  code, and V3 showed it too (notes, 17). Record what each frame paints, with both kits.

## 12. Release

- One changeset per package touched, written for a reader who did not see the PR.
- One package per component. The table is one package: `DataTable`, the parts, `useTable`, the
  cells and the rules.
- Add exports to the `ui-kit` kitchen sink.
- README package table, `CLAUDE.md` structure line, `docs/README.md` index.
- CI is the gate: `pnpm check` (Biome + `data-ui` uniqueness), `typecheck`, `test`, `build`, and
  the stories (`pnpm typecheck:stories`, `pnpm test:stories`).
- Open Storybook and look at every story of the component in both themes before opening the PR.

---

## Lessons log

Short, dated notes on what we learned the hard way, to feed back into the steps above.

- **2026-09-02** — A stale Storybook scaffold existed on a remote branch. Always list remote
  branches during research.
- **2026-09-02** — Merging a formatter upgrade (Biome 2) produced conflicts only in files the
  feature branch had rewritten. Resolve with the feature branch's content, then re-run the formatter.
- **2026-09-02** — Sorting descending flipped empty values to the top because the emptiness rank
  was negated with the direction. Handle "empties last" *outside* the direction flip.
- **2026-09-02** — `Array.prototype.sort` never passes `undefined` to a comparator; it moves those
  elements to the end itself. Test comparators on `undefined` directly, not through `sort`.
- **2026-09-02** — Turbo can report a transient failure when a formatter rewrite invalidates a
  build mid-pipeline. Re-run with `--force` before hunting a phantom error.
- **2026-09-02** — A merged header `colspan` cannot respond to container queries. A hidden
  column under a group header left a phantom column. Rule: grouped columns share visibility;
  enforced in the validator, not just documented.
- **2026-09-02** — Testing Library does not auto-clean between tests without Vitest globals;
  14 "failures" were DOM leaking from earlier tests. Add `afterEach(cleanup)` in the setup file.
- **2026-09-02** — Browser tooling writes artefacts into the repo (`.playwright-mcp/`, screenshots)
  and macOS drops `.DS_Store` everywhere; `git add -A` swept them into a commit. Read `git status`
  before every commit, keep the ignore file exhaustive, and check it ends with a newline before
  appending — a missing one fused two patterns into a bogus entry.
- **2026-09-03** — Prefer a schema-derived value over a measured one. Pinned-column offsets
  looked like a ResizeObserver job; a `calc()` built from declared widths plus a validator rule
  ("inner pinned columns need `width`") did it with zero runtime and works for any renderer.
- **2026-09-03** — When CSS physics forbid a combination (horizontal scroll container + header
  sticky to the page), make the trade-off an explicit option (`layout: 'contained' | 'page'`)
  instead of a clever workaround. Document what each mode gives up.
- **2026-09-03** — TypeScript narrowing does not survive into callbacks. Capture the narrowed
  value in a `const` before mapping over it.
- **2026-09-03** — A layout mode that rewrites `display` (the stacked card layout) silently
  out-ranked the breakpoint-visibility rules and showed every column at once. Route the property
  through a custom property (`display: var(--_cell-display, table-cell)`) that the mode switches,
  so the later, lower-specificity visibility rules keep winning. Screenshot caught it; tests didn't.
- **2026-09-03** — Biome suppressions cannot target an attribute on a multi-line JSX tag. When a
  linter fights a deliberate attribute, ask whether the attribute belongs in the contract helpers
  anyway; here explicit ARIA roles moved into `getElementAttributes()` and the lint issue vanished.
- **2026-09-03** — Give every cell one content wrapper (`.cellContent`). Free-floating text nodes
  cannot be laid out; the wrapper made the card layout's label/value split trivial.
- **2026-09-03** — A progress bar rendered empty although its computed colour and `width: 85%`
  were correct: the fill was a `span`, inline, so width was ignored. Computed-style checks are not
  layout checks; when verifying a visual, measure `getBoundingClientRect()` or look at the pixels
  at 1:1. Any element that gets a width must have a block-ish display.
- **2026-09-03 (Figma)** — Alias the new file's semantic colour variables to the *library's* variables
  instead of copying values: light/dark/high-contrast then belong to one collection. The library's
  default mode was Dark, so pin documentation and component frames to Light explicitly.
- **2026-09-03 (Figma)** — `resize()` fixes both axes of an auto-layout frame; set `layoutSizingVertical
  = 'HUG'` afterwards or content is clipped at 1px. Same for swatch cards and restacked rows.
- **2026-09-03 (Figma)** — Multi-path icons: build from SVG with `createNodeFromSvg` and reparent the
  vectors. Setting `x/y` on a vector after assigning `vectorPaths` collapses its position.
- **2026-09-03 (Figma)** — `setBoundVariableForPaint` returns a paint without the `opacity` you passed;
  spread the paint and set opacity after binding.
- **2026-09-03 (Figma)** — Screenshot every component set at ≥2× before moving on; three of the
  fixes above were only visible in pixels.
- **2026-12-11 (Storybook)** — A framework-free file must say on its own first line that its JSX
  is the kit's (`/** @jsxImportSource @future-standard-ui/view */`). The cells relied on a
  package-wide setting instead; read from source by another tool (Storybook), their JSX would
  have been read as React. A setting that lives outside the file does not travel with it.
- **2026-12-11 (Storybook)** — Moving tests is safe when the recordings move with them. The
  table's 13 scenarios were ported from a test kit to stories with their recorded files
  untouched: the port was right when every file was reproduced without re-recording. Change the
  harness and the expectations in separate steps, never together.
- **2026-12-11 (Storybook)** — Storybook's test plugin turns off writing files from the browser,
  and a blocked write is only a log line: the run reported "9 written" and wrote nothing. Check
  that a recorded file exists on disk after the first run of a new story.
- **2026-12-14 (React first)** — A hook that wraps an object built for another purpose keeps that
  object's shape. `useTable` returned 25 getter functions (`table.getRowModel().rows`) long after
  the store behind them had gone. When what is underneath changes, look again at what is handed
  out: a hook returns values and actions.
- **2026-12-14 (Storybook)** — Stories named for an area of the component (`Columns`, `Rows`)
  read as confusing: each held four or five unrelated features. Name a story for the feature it
  shows, and leave to `Default`'s switches what a switch already shows.
- **2026-12-14 (CSS)** — A layout that depends on a breakpoint chosen in a schema was copied once
  per breakpoint (the stacked table: 131 lines, four times), because a container query cannot
  read a variable. Write one short rule per breakpoint that only sets a mark, and the layout
  once, under a style query for the mark.
- **2026-12-14 (CSS)** — Checking a stylesheet change by measuring computed styles: Chrome lists
  an element's custom properties among them, so a new custom property shows as a difference on
  every element that inherits it. Leave names that start with `--` out of the comparison.
- **2026-12-15 (alongside)** — The theme changed a product's menu logo and V3's text widths,
  though no V3 variable changed: `color-scheme` on the product's own theme classes, and a second
  `@font-face` for a family the product declares. Diff the computed style of every element outside
  the component, in both themes, before calling a kit safe to add.
- **2026-12-16 (alongside)** — A test of the kit in a product ran on sample data with a stand-in
  user. It hid most of the menu and broke links, and was not the product. Test in the product as
  it runs, with only the component changed.
- **2026-12-16 (alongside)** — A behaviour keyed on cell type names in CSS (no row line before the
  first text column) broke when a product registered a changed thumbnail under a name of its own.
  Decide such things in the core, from the schema, and let a column override it (`divider`).
- **2026-12-16 (alongside)** — A table that flashed into another order on load was drawing exactly
  what the screen gave it: the screen stored a fetched list unsorted and sorted it in an effect.
  Screens derive the rows they show during render.
