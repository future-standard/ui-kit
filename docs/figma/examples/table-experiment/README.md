# Table Experiment fixtures (2026-12-09)

Schema, rows and placement targets used to replace the old camera tables in the "Table Experiment"
file (`VnvDemxyXNzet7GshXfa5Y`, page "📹 2a. Cameras", node `4001:11873`) with the new kit tables.
All four list-view screens show the same ten cameras, so they share one schema and one rows file;
each screen has its own target.

- `cameras.schema.json`: TableSchema (`id: cameras-list`, density `comfortable`, multiple selection).
- `cameras.rows.json`: the values read off the old design.
- `<view>.target.json`: where the table goes and which old node to hide, one per screen.

    pnpm figma:table docs/figma/examples/table-experiment/cameras.schema.json \
      docs/figma/examples/table-experiment/cameras.rows.json --limit 10 --locale en-GB \
      --now 2026-08-26T14:32:00+09:00 \
      --target docs/figma/examples/table-experiment/cameras.target.json --out out.js

Then run `out.js` with `use_figma` against the Table Experiment file.

Widths: the column widths plus the 40px selection column add up to 1008px, the old table's width.
The new table is placed at x 176 and 16px lower than the old one (y 465, or y 462 on the Selection
screen), because the old header row was 72px tall and the kit header is 56px. That puts every body
row exactly where the old row was. `comfortable` density gives 56px rows, the same as the old design,
so the tooltips drawn over the old rows still point at the right rows. Switch the schema to
`normal` (48px rows) to see the kit default; the tooltips would then no longer line up.

## Hand edits after generating

These were done with `use_figma` on the new tables only, after running the generator:

1. **Photos.** Each row's photo was copied from the old (hidden) thumbnail into the kit thumbnail's
   `Image` rectangle, and the placeholder glyph was hidden. The ledger note for
   `Cell Content/Thumbnail` says to do this.
2. **Selected rows (Selection screen only).** Rows 3 and 6 (Reservoir East, Gate House) are selected,
   as in the old design. Their selection control was set to `State=Checked`, their row fill and cell
   fills were set to `table/row/background-selected`, and the select-all control was set to
   `State=Indeterminate`. The generator does not apply row states.
3. **Tooltips on top (Tooltip and Deleted Camera screens).** The new table was moved below the
   tooltip layers so that the tooltips draw above it.

## Status

| Screen | Old table (hidden, renamed "(old table)") | New table node | Status |
|---|---|---|---|
| Cameras (`4024:47456`) | `I4024:47458;1321:23399;10825:13273` | `15006:10486` | Done |
| Cameras - Selection (`4034:37265`) | `I4034:37267;1321:23399;10825:13273` | `15007:10253` | Done, rows 3 and 6 selected by hand |
| Cameras - Tooltip (`4085:495617`) | `I4085:495619;1321:23399;10825:13273` | `15007:28877` | Done, tooltips kept on top |
| Cameras - Deleted Camera (`6019:90107`) | `I6019:90109;1321:23399;10825:13273` | `15007:35407` | Done, tooltip kept on top |

The generator created a local `Table Columns` collection in the file (mode `Cameras-list`).
Hiding the old table does not move the pagination below it, because its hugging parent keeps its
height.

Not replaced: the grid views have no tables. The "Parked - superseded or not yet refreshed (do not
build from)" section has two older table screens (Other States, a grouped table; Awaiting Upload).
The "Cameras - components" section has the source components (`Content/Camera List`,
`Cameras Aggregate`, `Cameras Aggregate - Grouped`).

## Gaps

- **Action icon.** The old row action is a circled right arrow ("open camera"). The kit has no such
  icon published, so the generator uses `play`. Lucide `circle-arrow-right` would need adding with
  `pnpm figma:icons` and a library republish.
- **Last Upload.** The old cell shows the relative time on top ("Just now", "3 weeks ago") and the
  date below. The kit timestamp always puts the date first and the relative time second. It also
  formats relative time with `Intl` ("now", "21 days ago"), and en-ZA dates look like
  `2026/08/26, 14:32`.
- **Row selection.** Each `Table/Cell` has an opaque `table/row/background` fill, so changing the
  row frame's fill (the starting-frame way to show row states) is hidden behind the cells. The
  selected rows needed the fill on every cell as well.
- **Sort indicator.** The old header shows Camera Name as sorted. The generator always uses
  `Sort=None`, because sorting is runtime state, not part of the schema.
- **KM Post** is plain text (`1km 下`). The kit has no cell type for a value plus a direction.
- **Style differences that come from the kit:** the table has a border and rounded corners, the
  PTZ "No" is muted (boolean false), and the status badges are smaller.

## Polish pass (2026-12-09)

This was a design exploration in Figma only; no code was changed. The aim was to make the four
generated tables (`15006:10486`, `15007:10253`, `15007:28877`, `15007:35407`) look like the old
product tables: no container, no fills, low-contrast hairlines and lighter text. All four tables got
exactly the same overrides, applied by two `use_figma` scripts (one for tier 1, one for tier 2). No
instance was detached, no node was moved, and row heights and column widths did not change.

The reference values were read from the hidden old tables
(`I4024:47458;1321:23399;10825:13273` and the matching nodes on the other screens). All colours are
for the screen's Dark mode.

Old variables used directly, because no kit token has the same value:

- old `Grey/11` (body), `VariableID:199249e48c0f1444ffa883f3f484ee79d99b1dcd/104:446` = #b1b4bd
- old `Grey/8`, `VariableID:58496f80841f9a49acf13264b9fa80ee982f5d91/3902:486` = #5a6169

Kit tokens that already equal an old value:

- `table/text/strong` = #d5d8dc (old `Grey/12`)
- `table/header/text` = #9a9fa7 (old header `Grey/11`)
- `table/row/divider` = #272a2d (old `Grey/4`)
- `table/accent` = #80b5ff (old `Primary/9`)

Node names in the table:

- table frame = the generated root FRAME
- row frame = `Header Row` / `Row n` FRAME
- utility frame = `Select All` / `Select` FRAME
- header cell = `Table/Header Cell` INSTANCE
- cell = `Table/Cell` INSTANCE

| # | What | Kit default → polished | How applied | Tier | What the kit would need so the generator produces this by default |
|---|---|---|---|---|---|
| 1 | Table frame fill | `table/background` #111113 → none | table frame `fills = []` | 1 | `table/background` transparent, or a "no surface" table style; generator stops filling the root |
| 2 | Table frame border | `table/border` #2e3135, 1px on all 4 sides (weights bound to `table/border-width`) → none | table frame `strokes = []` | 1 | Unbordered by default (bordered as an opt-in style), or `table/border-width` = 0 |
| 3 | Table frame corner radius | `table/radius` 4 → 0 | 4 corner radii unbound, set to 0 | 1 | `table/radius` = 0 for the unbordered style |
| 4 | Table frame clipping | `clipsContent` true → false | table frame property | 1 | Generator clips only when radius > 0 |
| 5 | Header row fill | `table/header/background` #18191b → none | `Header Row` FRAME `fills = []` | 1 | `table/header/background` transparent |
| 6 | Row frame divider | `Header Row` bottom stroke `table/border` and `Row n` bottom stroke `table/row/divider`, 1px (weight bound to `table/border-width`) → 0 | row FRAMEs: `strokeBottomWeight` unbound, set to 0. Dividers now come from the cells (#10, #12) | 1 | Generator: no row-frame stroke; draw dividers per cell so leading columns can skip them |
| 7 | Body row fill | `table/row/background` #111113 → none | `Row 1`–`Row 10` FRAME `fills = []` | 1 | `table/row/background` transparent |
| 8 | Utility column divider | `Select All` bottom stroke `table/border` 1px → 0; utility fills already none | utility FRAMEs: `strokeBottomWeight` unbound, set to 0 | 1 | No divider under utility columns (select / expand) |
| 9 | Header cell fill | `table/header/background` #18191b → none | each `Table/Header Cell` INSTANCE `fills = []` (8 per table) | 1 | `Table/Header Cell` component without fill (or transparent token) |
| 10 | Header cell divider | `table/border` #2e3135 1px → `table/row/divider` #272a2d 1px on columns 3–8; none (`strokeBottomWeight` 0) on columns 1–2 (thumbnail, icon) | header cell INSTANCE `strokes` rebound; bottom weight 0 on the first two | 1 | Header divider uses `table/row/divider`. A per-column `divider: false`, or the rule "no divider under leading thumbnail/icon columns" |
| 11 | Body cell fill | `table/row/background` #111113 → none | each `Table/Cell` INSTANCE `fills = []` (80 per table) | 1 | `Table/Cell` component without fill. This also lets row-state fills on the row frame show through (gap above) |
| 12 | Body cell divider | `table/row/divider` #272a2d 1px → library `Grey/6` **#363a3f** 1px on columns 3–8 of rows 1–9. `Grey/6` is `VariableID:575128b4cd0b79d581e896f9098639cbd780b38f/3902:484`, in the same Colors collection as the old `Grey/4`. None on columns 1–2 or on any cell of the last row. Header line stays #272a2d (#10) | each cell INSTANCE gets `strokes = [paint]`: the paint's base colour is set to #363a3f, then `setBoundVariableForPaint(paint, 'color', Grey/6)`. `strokeBottomWeight` set to 0 where there is no divider | 1 | A body-divider token one step lighter than the header line (Grey/6 in dark mode, header on Grey/4). Same per-column rule as #10, plus "no divider under the last row" |
| 13 | Header label | `Table/Header` style: Noto Sans JP Bold 13, letter spacing 2% → Noto Sans JP Bold **14**, letter spacing **0.4px**; colour `table/header/text` #9a9fa7 (unchanged) | header cell `Label` TEXT: fontSize, letterSpacing and fill overrides (the text style is detached on that node) | 1 | `Table/Header` text style 14px, 0.4px tracking (at least in comfortable density) |
| 14 | Sort icon | `Up`/`Down` VECTOR stroke `table/header/sort-icon` #696e77 → `table/header/text` #9a9fa7 | stroke override on the vectors inside the `Sort Icon` instance | 1 | `table/header/sort-icon` aliased to the header text colour |
| 15 | Body text (Camera Name, KM Post) | `Value` TEXT Lato **Medium** 14, `table/text/default` #9a9fa7 → Lato **Regular** 14, `table/text/strong` #d5d8dc | TEXT overrides inside the cell INSTANCE (fontName, fill; style detached) | 1 | `Table/Cell/Default` style uses Lato Regular; `table/text/default` aliases Grey/12 (#d5d8dc), the value `table/text/strong` has now |
| 16 | Timestamp text colours | `Time` Lato Medium 14 `table/text/default` → Lato Regular 14 `table/text/strong`; `Secondary` Lato Regular 12 `table/text/muted` #696e77 → old Grey/11 #b1b4bd | TEXT overrides inside the `Cell Content/Timestamp` INSTANCE | 1 | A secondary-text token at #b1b4bd (e.g. `table/text/secondary`); `table/text/muted` (#696e77) is too dark for secondary lines |
| 17 | PTZ (boolean) | `Label` Lato Medium 14; Yes `table/text/default`, No `table/text/muted` #696e77 → Lato Regular 14; Yes `table/text/strong` #d5d8dc, No old Grey/11 #b1b4bd | TEXT overrides inside the `Cell Content/Boolean` INSTANCE | 1 | `Cell Content/Boolean`: Regular weight; False label uses the secondary-text token |
| 18 | Status badge label | Noto Sans JP **Bold 11**, tone colour (`table/cell/tone-*`) → Noto Sans JP **Regular 12**, `table/text/strong` #d5d8dc | TEXT override inside the `Cell Content/Status` INSTANCE | 1 | Badge label Regular 12 in neutral strong text; tone only on the dot and the 16% background |
| 19 | Camera icon colour and mode | `Cell Content/Icon` is pinned to Colors **Light** in the library, so its strokes resolve to light-mode values on the dark screen (`table/text/muted` → #8b8d98) → Colors **Dark**; icon vectors stroke → `table/text/strong` #d5d8dc | `setExplicitVariableModeForCollection(Colors, Dark)` on the nested INSTANCE + stroke override on the vectors | 1 | **Bug:** remove the Colors=Light pin from `Cell Content/Icon` (it should inherit). The icon cell should use the strong text colour (old icons are Grey/12) |
| 20 | Actions colour mode | `Cell Content/Actions` pinned to Colors **Light** → **Dark** (the action icon then resolves `table/text/default` #9a9fa7) | `setExplicitVariableModeForCollection(Colors, Dark)` on the nested INSTANCE | 1 | **Bug:** remove the Colors=Light pin from `Cell Content/Actions` |
| 21 | Checkbox | `Table/Selection Control` 16×16, radius 3; unchecked fill `table/row/background` #111113 and stroke `table/text/muted` #696e77 1.5px → 18×18, radius 5; unchecked: no fill, stroke old Grey/8 #5a6169 **2px**. Checked/indeterminate keep `table/accent` #80b5ff (= old Primary/9) | resize + cornerRadius on each control INSTANCE (11 per table); fills/strokes/strokeWeight on the unchecked ones | 1 | `Table/Selection Control`: 18px, radius 5, 2px border on a control-border token (#5a6169), transparent when unchecked |
| 22 | Selected rows (Selection screen) | rows 3 and 6: row and cell fills `table/row/background-selected` → none (the old design shows selection only through the filled checkbox) | covered by #7 and #11 | 1 | Decide whether selected rows get a background. The old product has none; the kit uses `table/row/background-selected` |
| 23 | Last Upload text and order | `Time` = date (`2026/08/26, 14:32`), `Secondary text` = Intl relative ("now", "21 days ago") → `Time` = old relative wording ("Just now", "1 min ago", "2 mins ago", … "3 weeks ago") in Lato **SemiBold 12**, line height auto; `Secondary text` = old date (`2026/8/26 14:32`) in Lato Regular 12, line height auto; gap 2 → 4 | text-property overrides (`Time`, `Secondary text`) on the `Cell Content/Timestamp` INSTANCE + TEXT font/size/line-height + instance `itemSpacing` | 2 | A timestamp option to put relative time first (e.g. `primary: 'relative'`) and a component variant for it (SemiBold 12 over Regular 12). The product's relative wording (abbreviated "min/mins", weeks) and the date pattern `yyyy/M/d HH:mm` need format options; `Intl.RelativeTimeFormat` and en-ZA cannot produce them |
| 24 | Row action icon | `Action 1` icon slot `Icon/play` (kit) → `Action/Forward` (the old design's circled right arrow, a component from the product's own library, key `3d38a6ca5e4fa6e7ee51f43e2d4a7cd14c3db214`). It keeps its own colours: circle Grey/12 #d5d8dc, arrow Grey/11 #9a9fa7, 1.5px | `setProperties` on the `Icon` INSTANCE_SWAP property of each `Cell Content/Action Button` instance | 2 | Add Lucide `circle-arrow-right` with `pnpm figma:icons`, map it in `icons.json` (e.g. `"open": "circle-arrow-right"`), republish the library |

**Bug found after the first polish pass (fixed).** The body-row dividers rendered pure black
(#000000) instead of grey. The first pass re-bound each body cell's stroke to `table/row/divider`,
the same variable the `Table/Cell` component already uses, on a paint whose placeholder colour was
black. Figma kept the black colour as an instance override but treated the identical binding as
"no override". The API still reported the binding and resolved #272a2d, while the canvas painted
#000000. The header cells were not affected: their default variable was different (`table/border`),
so the new binding stuck.

The user spotted it ("the dividers between rows look dark"). The coordinator then measured the
render: 1:1 PNG, pixel at x 520 read #000000 at every row line. The fix re-applied the body
dividers with the paint's base colour set to the resolved value before binding, and bound them to
`Grey/6`, a softer line (see #12).

Verified by pixel on all four screens, 1:1 renders, columns x 520 / 700 / 1100:

- header line: #272a2d
- the nine row lines: #363a3f
- no line under the last row
- checkbox, thumbnail and icon columns: no line
- no pure-black runs inside any table

An audit of every visible fill and stroke in the four tables found no other paint whose stored
colour differs from its resolved variable, and none that resolves to a light-mode value.

Lesson for the generator runtime and hand edits: build a bound paint with the variable's resolved
colour as its base, not black. Otherwise a binding that equals the component default shows the
placeholder colour. Check the result by pixel, not by reading variable values.

Tried but not applied: making the badge dot 8×8 to match the old dot. The dot is the `Dot` ELLIPSE
in `Cell Content/Status`. `resize()` on a child of a swapped nested instance is ignored, so it stays
6×6. Changing it needs the library: `table/status-dot-size` 8 in comfortable density.

Still different from the old tables (not changed, because the change would touch layout or the
library):

- Columns start about 63px further right. Kit cells have 16px padding on both sides (old: 0 left,
  16 right), and the utility, thumbnail and icon columns are 40/96/48 (old 34/63/40).
- The header row is 56px with the label centred (old: 72px, label near the bottom).
- Thumbnails are 64×36 (old 55×42), set by `table/thumbnail-*`.
- Badge backgrounds use the kit tone at 16% (e.g. danger #d16565) where the old used Red/A3 #fd3838
  at 16%. Badge padding differs slightly.
- The sort glyph is the kit up/down pair on every sortable column (old: ⌄ on the active sort,
  ↕ on the others).
- The table is 1006px wide (was 1008 including the removed 2px border). Setting `column/3/width` to
  254 in the local `Table Columns` mode `Cameras-list` would restore 1008, but it changes a column
  width.
- The select-all box is indeterminate on the Selection screen (kit behaviour; the old design showed
  it unchecked).

To revert: re-run the generator for a clean table (the commands above). Then repeat the earlier hand
edits (photos, selected rows, tooltip order), hide or remove the polished frame and keep the new
one. To undo by hand instead:

- Table frame: fill `table/background`; stroke `table/border` with the 4 weights bound to
  `table/border-width`; radii bound to `table/radius`; clip on.
- Row frames: fill `table/header/background` or `table/row/background`; `strokeBottomWeight` bound
  to `table/border-width`.
- Every header cell, cell and nested content instance: "Reset all changes". This also restores the
  `Icon/play` swap, the timestamp text and the Light pin.
- Selection controls: "Reset all changes".

Screenshots (1664px renders) are in the job's scratch folder as `polished-*.png`, next to the
earlier `before-*.png` and `after-*.png` (not in the repo).
