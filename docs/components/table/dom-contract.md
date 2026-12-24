# Table — DOM Contract

The DOM contract is the table's markup as a product may rely on it: the **parts** and the
**state attributes**. The stylesheet is written against it, a product's overrides are written
against it, and a kit ported from this one has to produce the same.

The source of truth is `packages/table/src/core/domContract.ts`. The table's parts take their
attributes from its functions (`getRootAttributes`, `getElementAttributes`, `getHeadAttributes`,
`getBodyAttributes`, `getHeaderCellAttributes`, `getCellAttributes`, `getRowAttributes`) and
never write them by hand.

## Rules

1. **`data-ui` names the part.** It is never hashed and is the documented override hook:
   `[data-ui="table-row"]`. Never target hashed module classes or DOM shape (`div > div:nth-child(2)`).
2. **Booleans are presence attributes.** `data-zebra="true"` when on, attribute omitted when off.
   Select with `[data-zebra]`.
3. **Enumerations are values.** `data-align="end"`, `data-density="compact"`.
4. **`aria-*` and explicit `role`s ship with the contract.** A part does not invent its own
   accessibility. Roles are explicit because the stacked layout changes `display` on table parts,
   which strips implicit table semantics in some browsers. The helpers emit `table`, `rowgroup`,
   `columnheader`, `row` and `cell`.
5. **`undefined` attributes are dropped.** `compactAttributes()` does this.

## Parts

| `data-ui` | Element | Purpose |
|---|---|---|
| `table` | `div` | Root. Carries feature flags and status. Container for container queries. |
| `table-scroll` | `div` | Horizontal scroll container. Pinned columns stick inside it. |
| `table-element` | `table` | The semantic table. |
| `table-head` | `thead` | |
| `table-group-header-row` | `tr` | Row of merged group titles (only when any column has `group`). |
| `table-group-header-cell` | `th` | One merged group title, `colspan` = span. |
| `table-header-row` | `tr` | Column headers. |
| `table-header-cell` | `th` | One column header. |
| `table-sort-button` | `button` | Clickable sort control inside a sortable header cell. |
| `table-select-all` | `input[type=checkbox]` | Select-all control (multiple selection only). |
| `table-body` | `tbody` | |
| `table-group-row` | `tr` | Section header when grouping is on. |
| `table-row` | `tr` | A data row. |
| `table-cell` | `td` | A data cell. |
| `table-select-row` | `input[type=checkbox]` | Per-row selection control. |
| `table-expand-toggle` | `button` | Opens/closes the row's drawer. Present on every row of an expandable table; `disabled` on rows that cannot expand, and on every row when the table has no drawer content. |
| `table-drawer` | `tr > td[colspan]` | Expanded content beneath a row. |
| `table-status` | `tr` | The loading / empty / error row, when there are no rows to show. |
| `table-status-overlay` | `div` | Laid over the rows while loading, when there are rows. |

Inside those, every part has a name too: `table-header-label` (a header's text), `table-sort-icon`
with `table-sort-up` and `table-sort-down`, `table-utility-header` and `table-utility-cell` (the
select and expand columns, with `data-utility`), `table-cell-content`, `table-group-cell`,
`table-group-toggle`, `table-group-count`, `table-drawer-cell`, `table-drawer-content`,
`table-status-cell` and `table-status-content`. The standard cells name theirs `cell-…`
(`cell-action`, `cell-action-icon`, `cell-status-dot`, `cell-status-label`, `cell-progress-track`,
`cell-progress-fill`, `cell-progress-value`, `cell-composite-part`, `cell-unit`,
`cell-placeholder`, `cell-thumbnail-placeholder` and the rest).

Group header cells (`table-group-header-cell`) also carry `data-visible-from` / `data-visible-until`
when every column in the group shares them, plus `data-empty` for the placeholder cells above
ungrouped columns.

## Root attributes — `getRootAttributes(schema, { status })`

| Attribute | Values | From |
|---|---|---|
| `data-layout` | `contained` `page` | What scrolls up and down. `contained`: the table, which was given a height (`maxHeight`). `page`: the page, with the table as tall as its rows |
| `data-table-id` | schema `id` | `schema.id` |
| `data-density` | `compact` `normal` `comfortable` | `features.density` (default `normal`) |
| `data-appearance` | `open` `boxed` | `features.appearance` (default `open`); always present |
| `data-selection` | presence | `features.selection` |
| `data-zebra` | presence | `features.zebra` |
| `data-sticky-header` | presence | `features.stickyHeader` |
| `data-expandable` | presence | `features.expandable` |
| `data-grouped` | presence | `features.grouping` set |
| `data-sticky-group-header` | presence | `features.grouping.stickyGroupHeader` |
| `data-stacked-below` | `sm` `md` `lg` `xl` (omitted when `stacked: false`) | `features.stacked`, `md` by default — CSS stacks rows into cards under this container width |
| `data-status` | `idle` `loading` `empty` `error` | `TableOptions.status` (default `idle`) |

## Column attributes — on header cells **and** body cells

| Attribute | Values | From |
|---|---|---|
| `data-column` | column id | |
| `data-cell-type` | the cell type name (`text` by default) | on header cells too, so a header can be styled to match its column |
| `data-align` | `start` `center` `end` | `column.align` (default `start`) |
| `data-emphasis` | `low` `normal` `high` | `column.emphasis` (default `normal`) |
| `data-pin` | `start` `end` (omitted when unpinned) | runtime `columnPinning` state, seeded from `column.pin` |
| `data-pin-edge` | presence | innermost pinned column on its side; where the divider/shadow is drawn. |
| `data-visible-from` | `sm` `md` `lg` `xl` | `column.visibleFrom` — CSS hides below this container breakpoint |
| `data-visible-until` | `sm` `md` `lg` `xl` | `column.visibleUntil` — CSS hides at and above this breakpoint |
| `data-divider` | `none` (omitted when the column draws the line) | `column.divider`, or the default worked out by `getColumnsWithoutDivider` in the core: the column draws no line under its row (or its header) |

Header cells add:

| Attribute | Values |
|---|---|
| `role` | `columnheader` |
| `data-sortable` | presence |
| `data-sort` | `asc` `desc` (omitted when unsorted) |
| `aria-sort` | `ascending` `descending` `none` (omitted when not sortable) |

Body cells add:

| Attribute | Values |
|---|---|
| `data-cell-type` | the cell type name (`text` by default) |
| `data-label` | the column header text; shown beside the value in the stacked layout via `attr(data-label)` |
| `role` | `cell` |

## Row attributes — `getRowAttributes(row, schema, { tone, state, active })`

| Attribute | Values | Notes |
|---|---|---|
| `role` | `row` | |
| `data-key` | row key | from `schema.rowKey` |
| `data-index` | render index | |
| `data-selected` | presence | |
| `data-active` | presence | the row open elsewhere on the screen (`activeRowKey`); not selection |
| `data-expanded` | presence | |
| `data-tone` | consumer string, e.g. `warning` `muted` | semantic colouring; the CSS module styles a small set, projects add more in an override layer |
| `data-state` | consumer string, e.g. `pending` `disabled` | lifecycle hint; replaces per-cell dimming hacks |
| `aria-selected` | `true` `false` | only when selection is enabled |
| `aria-current` | `true` | only on the active row |
| `aria-expanded` | `true` `false` | only on rows that can expand (`features.expandable`, including its `when`), and only when the table has drawer content |

## Custom properties set on the table's elements

The table's own values, set by its code on its elements. Like every value of the table's own they
are named `--_<thing>`.

| Property | On | Value | From |
|---|---|---|---|
| `--_pin-offset` | pinned header/body cells, utility cells | CSS length expression for `left` (start) / `right` (end) | `table.pinLayout.get(id)` → `getPinStyle()`; utility cells use `0px` / `calc(var(--table-utility-width) * n)` |
| `--_max-height` | root | CSS length | `maxHeight` prop |
| `--_sticky-offset` | root | CSS length | `stickyOffset` prop. For every table at once, the theme's token `--table-sticky-offset`, which this otherwise takes. Where a sticky header rests below the top of the screen, in the `page` layout |
| `--_thumbnail-width`, `--_thumbnail-height` | a thumbnail cell's image or placeholder | CSS length | the column's `width`, `height` and `aspectRatio` options |
| `--_truncate-max-width` | a truncate cell | CSS length | the column's `maxWidth` option |

Utility cells (select / expand) additionally carry `data-utility="select" \| "expand" \| "group"`.

## Responsive visibility is CSS

`data-visible-from` / `data-visible-until` are emitted on every render; the CSS module hides the
cells with container queries. These columns are **not** dropped from the rows, so the same markup
serves every width and no script runs on resize. Named breakpoint widths are defined in the CSS
module and mirrored in Figma.

The stacked card layout is CSS too. Below the breakpoint the stylesheet marks the table element
(`--_stacked: true`) and the card layout follows from the mark.

## For a kit ported from this one

A port does not have to work out the markup. It is written down, story by story, in
`packages/table/baselines/`: what each story draws, and for the scripted ones what every step
changes and reports. A port is right when it reproduces every file
([how the files are made](../../storybook.md)).

What a port takes as it is: the stylesheet, and `packages/table/src/core/`, which holds this
contract's functions along with the table's other rules and has no React in it.

## Override example

```css
@layer overrides {
  [data-ui='table'] [data-ui='table-row'][data-tone='warning'] {
    --_row-background: var(--caution-3);
  }
}
```
