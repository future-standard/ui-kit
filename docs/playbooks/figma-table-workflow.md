# Playbook — Building Tables in Figma (with an agent)

Status: **built 2026-09-04 (prototype).** All 16 `Cell Content/*` components, the `Table Columns` variables, the
starting frame and the schema → Figma generator exist; the generator has produced the cameras table. Next: the
limits listed under "Generator" below, then Code Connect (plan §9). Tables are classically hard to assemble in Figma:
instances cannot gain or lose columns, and column widths must be edited cell by cell. We solve
this with a workflow rather than a cleverer component. The table components in the Figma file
are the vocabulary; an agent, guided by a person, does the assembly from the same JSON schema
that drives the code.

Related: [table plan](../plans/table.md) (Figma track), [schema quickstart](../components/table/schema-quickstart.md),
[Figma build state](../figma/table-build-state.json), [consolidation log](../plans/design-code-consolidation.md).

## The workflow

```
Designer                          Agent                                   Outputs
────────                          ─────                                   ───────
1. Rough mockup: places            2. Reads the mockup frame (get_metadata/  • Full Table frame in Figma,
   Cell Content/* components          get_design_context): which cell types,   built from the real components,
   in one or two example rows,        in what order, any labels/widths.        widths/alignment/emphasis set,
   optionally a header row.        3. Asks the designer: what data is this?    populated with sample data
   Or: describes the table in         Which product (cameras, clips, roads…)?  • The JSON TableSchema (optional)
   words.                             Any specific values to show?             • Both stay in sync because the
                                   4. Builds the TableSchema JSON (validated     schema is the single input
                                      against table.schema.json).
                                   5. Generates the Figma table from schema
                                      + sample data (starting-frame pattern).
                                   6. Screenshots, checks, hands back.
```

The mockup is an *input*, never the deliverable. The generated frame is the deliverable.

## What the agent needs (1–3 built 2026-09-04)

1. **Starting-frame pattern.** ✅ `Table / Starting Frame` (node `105:267`, Table page) is the template
   *frame* designers copy; header cells and cells stay instances so tokens, density, theme and states keep
   working, while header row and rows are plain auto-layout frames the designer (or agent) owns. Row
   states are set by swapping the row fill (`table/row/background-hover` etc.). The `Table` component
   stays as the anatomy reference. Documented on the Table page.
2. **Column-width variables.** ✅ Collection `Table Columns` with `column/1..12/width` (12 because the
   cameras schema has 10 columns). Every header cell and body cell in a column binds its FIXED width to
   the column's variable, so a column is resized with one edit. **One mode per table** (`Default` = 160
   each, `Cameras` = the cameras schema widths); the generated frame pins its mode. The schema's `width`
   maps onto these; `fr`/`%` widths need a pixel decision at generation time.
3. **Schema → Figma generator.** ✅ Prototype: `pnpm figma:table <schema.json> <rows.json> --out out.js`
   (`scripts/figma/generate-table.mjs`, Figma-side runtime in `scripts/figma/table-runtime.figma.js`).
   It validates the schema with `table-core` (`pnpm build` first), formats every value the way
   `table-cells` does (numbers, bytes, durations, timestamps + relative time, status tones, progress
   thresholds, conditions), and emits a `use_figma` script. The script sets the table's `Table Columns`
   mode (named after `schema.id`), builds the starting-frame structure, and per cell either sets the
   Cell's Value or swaps in the `Cell Content/*` component with its properties. Utility columns follow
   `features.selection` / `expandable`; the pinned-edge effect style goes on the innermost pinned column;
   density pins the `Table` mode. Run the emitted file with the `use_figma` tool (it screenshots itself).
   Example inputs: `docs/figma/examples/cameras.schema.json` + `cameras.rows.json` (from the dev-app data).
   **Also generated (2026-09-04):** the header-group row (`column.group` → `Table/Header Group Cell`, width =
   sum of the spanned columns), group rows (`features.grouping.by` → rows sorted by that accessor, one
   `Table/Group Row` with label + count per group), and the **stacked layout**: with `--container <px>` below
   `features.stacked.below` every row becomes a card (`Table/Card Header` with select / title / expand, one
   `Table/Card Field` per visible column); `visibleFrom` / `visibleUntil` columns are dropped for that
   container. Example: `cameras-grouped.schema.json` at `--container 400`.
   **Icons (2026-09-09):** the kit's icon set is Lucide. `pnpm figma:icons --from docs/figma/examples/icons.json`
   (or a list of Lucide names / custom `.svg` paths) creates `Icon/<name>` components on the **Icons** page
   from `lucide-static`; record the returned IDs under `icons` in the ledger. `icons.json` maps schema icon
   names (`options.icons`, `actions[].icon`) to Lucide names, mirroring the code's `icons` object; the table
   generator swaps icon cells and action buttons to those components and binds their strokes to the table
   text variables. Unknown names fall back to the placeholder with a warning.
   **Review fixes (2026-12-10).** These mirror the code (commit `2d23e4b`):
   - **Utility columns.** The select and expand columns are 40px at every density. They are bound to
     `table/utility-width`, which has a single mode.
   - **Expand toggles.** `features.expandable` may be `true` or `{ "when": Condition }`. Every row
     gets a toggle. Rows for which the core's `canRowExpand` is false get
     `Table/Expand Toggle` `Expanded=False, Disabled=True`, a ghosted chevron at 30% opacity in
     `table/text/muted`. In stacked cards, the card header's nested toggle is set to `Disabled=True`.
   - **Thumbnails.** The `aspectRatio`, `width` and `height` options follow the code rule:
     `height = height ?? round(width / ratio)`, with width 64 and ratio 16:9 by default. They select
     the `Cell Content/Thumbnail` variant `Ratio=16:9 | 4:3 | 1:1` (all 64px wide). A cell's content
     slot cannot be resized on an instance (resize, unbinding and re-binding size variables were all
     tried), so any other size is drawn with the closest ratio and a warning.
   - **Variant fallback.** Variant lookups match on the properties a set has. A consumer file whose
     library is not yet published with `Disabled` or `Ratio` gets the closest variant and a warning.
   - **Bound paints.** Every bound paint carries the variable's resolved colour as its base. If
     Figma drops a binding that equals the component's own binding, it paints that base colour, and
     with a placeholder base it painted black.

   Example: `review-fixes.schema.json` / `.rows.json` (comfortable density, one offline row).
   **Limits (prototype):** row tones/states are not applied; sticky header is not modelled (parked); non-`px` widths fall back to 160;
   a schema may have at most 12 columns (`column/1..12/width`); the mode-per-table approach depends on the
   plan's variable-mode limit.
4. **Standard sample data.** See below.
5. **Agent guide.** This page plus the schema quickstart are what an agent is given. Keep both
   short, exact, and copy-paste ready.

## Standard sample data (task)

Our products are consistent: cameras, clips and snapshots, recording nodes, roads and kilometre
posts, offices and routes, users. A shared, realistic sample dataset makes every table demo,
Storybook story, Figma frame and test speak the same language. Decide and record:

- Entities and fields: cameras (id, name, route, km post, office, status, PTZ, storage, counts,
  last seen), clips (name, camera, start/created, duration, size, status, thumbnail), snapshots,
  recording nodes, users. Start from the rows in `docs/figma/examples/` (`cameras.rows.json`,
  `clips.rows.json`), which already mirror mlit-cctv shapes.
- Japanese and English variants of names, offices and routes.
- Edge cases every table must show: long text, empty values, thresholds, mixed statuses.
- One home for it consumed by tests, the Figma generator and Storybook (a small package,
  e.g. `@future-standard-ui/sample-data`, JSON with a generator for volume).

Timing: **futures list** (decided 2026-09-04) — not needed for the current work. Until then the
generator uses the rows in `docs/figma/examples/`, and the stories their own
(`packages/table/src/stories.shared.tsx`).

## Prompts

**Agent recipe (today):** read the mockup or description → write `<id>.schema.json` (validate:
`pnpm figma:table` fails on an invalid schema) → pick or write `<id>.rows.json` (realistic values;
the files in `docs/figma/examples/` are the interim source) → `pnpm figma:table … --out out.js` (add
`--container <px>` for the responsive / stacked view) → run `out.js` with `use_figma` → check the
screenshot → hand back the frame and the schema JSON.

**For the agent, when a designer hands over a mockup:**
> Here is a rough row mockup in Figma: <node URL>. Read which cell components it uses and in what
> order, ask me what the data is and which product it belongs to, then produce the TableSchema
> JSON (validate it) and build the full table in Figma from the kit components with realistic
> sample data. Follow docs/playbooks/figma-table-workflow.md and docs/components/table/schema-quickstart.md.

**For the agent, from a description only:**
> Build a table for <purpose> showing <fields>. Produce the TableSchema JSON first, then the Figma
> table from the kit components with sample data, then tell me what you assumed.

## Principles

- The JSON schema is the contract between design, code and agents. If the generator needs
  something the schema cannot say, change the schema, not the generator.
- Components hold the design tokens and states; the workflow holds the layout. Do not fight
  Figma's instance model.
- Every generated table is a frame the designer can edit by hand afterwards.
