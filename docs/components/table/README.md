# Table

Schema-driven, responsive data table, in one package: `@future-standard-ui/table`.

| Export | What it is |
|---|---|
| `DataTable` | The table for the common case: a schema, the rows, and the state you want to control |
| `Table.*` | The parts (`Table.Root`, `Table.Head`, `Table.Row`, …), for a structure of your own |
| `useTable` | The hook that holds a table's state, for a structure built from the parts |
| `createTableCells` | The 16 standard cells, configured once |
| Schema types, `validateSchema`, formatters | The table's rules and calculations, in plain TypeScript. Also on their own, with no React and no stylesheet, as `@future-standard-ui/table/core` |

Examples of every feature, with their code, are in Storybook (`pnpm storybook`, under
Components → Table, with Cells and Parts under it). Background: [the table plan](../../plans/table.md).

---

## Installation

```bash
pnpm add @future-standard-ui/table @future-standard-ui/theme
```

The theme package provides the `--table-*` colour aliases; without it the table renders unstyled
colours.

## Import

```tsx
import { createTableCells, DataTable, type TableSchema } from '@future-standard-ui/table';
```

The stylesheets arrive with the package: no separate import. The theme tokens come with
`@future-standard-ui/theme` (where `useThemeToggle` lives).

## Usage

```tsx
const schema: TableSchema = {
  rowKey: 'id',
  columns: [
    { id: 'name', header: 'Camera', sortable: true, emphasis: 'high', pin: 'start' },
    { id: 'route', header: 'Route', accessor: 'location.route' },
    { id: 'clips', header: 'Clips', accessor: 'counts.clips', align: 'end', sortable: true },
    { id: 'lastSeen', header: 'Last seen', cell: { type: 'timestamp' }, visibleFrom: 'lg' },
  ],
  features: { selection: true, stickyHeader: true },
};

<DataTable schema={schema} data={cameras} clientSorting cells={{ timestamp: TimestampCell }} />
```

The schema is plain JSON — see the [schema reference](./schema.md), the
[quickstart for agents](./schema-quickstart.md), and the machine-readable
`@future-standard-ui/table/schema.json`. Anything that needs code (renderers, accessors,
comparators) goes in props.

### Controlled state (the list-screen pattern)

The table never reorders or filters data unless asked. Own the state, let the server sort:

```tsx
const [sorting, setSorting] = useState<SortingState>([{ id: 'startTime', desc: true }]);
const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
const { data, status } = useClips({ sort: sorting[0] }); // your fetch hook

<DataTable
  schema={schema}
  data={data}
  status={status}                       // 'idle' | 'loading' | 'empty' | 'error'
  state={{ sorting, rowSelection }}
  onSortingChange={setSorting}
  onRowSelectionChange={setRowSelection}
  slots={{ loading: <Spinner />, empty: t('No clips found'), error: t('Failed') }}
/>
```

Any slice left out of `state` is uncontrolled and managed by the table. While `status` is
`loading` and rows exist, the loading slot renders as an overlay; with no rows it renders in place.

The table never talks to a server itself: it reports what the user asked for and draws the rows
it is given. Storybook shows this with no server running (Components → Table → Sorted by a
server).

### Row hints

Instead of styling cells to dim a row, describe the row:

```tsx
getRowHints={(row) =>
  row.original.fileStatus === 'processing' ? { state: 'pending' }
  : row.original.fileStatus === 'failed' ? { tone: 'danger' }
  : undefined
}
```

`tone` (`info` `success` `warning` `danger`) and `state` (`pending` `disabled`) are styled by the
module; projects add more in an override layer via `[data-tone="…"]`.

### Responsive columns

```tsx
{ id: 'ingress', header: 'Ingress', accessor: 'traffic.ingress', visibleFrom: 'lg', group: 'Traffic' },
{ id: 'egress',  header: 'Egress',  accessor: 'traffic.egress',  visibleFrom: 'lg', group: 'Traffic' },
{
  id: 'traffic', header: 'Traffic', accessor: 'traffic.total', visibleUntil: 'lg',
  cell: { type: 'composite', options: { parts: [
    { accessor: 'traffic.ingress', label: '↓', unit: 'Mb/s' },
    { accessor: 'traffic.egress',  label: '↑', unit: 'Mb/s' },
  ] } },
},
```

Visibility is driven by the table's own width (container queries), not the viewport, with
breakpoints sm 480 · md 720 · lg 960 · xl 1200 px. Pinned columns (`pin: 'start' | 'end'`) stay
in view while the rest scroll; their sticky offsets are computed from the declared widths of
their pinned neighbours, so those neighbours must declare `width`.

### Stacked cards on small containers

On by default. Under the `md` container width (720px) every row becomes a card, rather than the
columns squeezing. Pick another breakpoint, or switch it off to keep rows at every width:

```tsx
features: { stacked: { below: 'lg' } }
features: { stacked: false }
```

In a card the column header appears as a label beside each value, the `emphasis: 'high'` column
is the card title, and the checkbox and expand toggle sit in the card header. It is CSS only, so it works with any cell type. It needs a browser
with container style queries: Chrome 111, Safari 18 or Firefox 151 (May 2026).
Pinning is meaningless in a stack and is switched off while stacked.

### Drawers, grouping, header groups

- `features.expandable: true` + `renderDrawer={(row) => …}` gives each row a toggle and a drawer.
  What the drawer shows is yours: text, or any content. There are no ready-made drawer layouts.
  `expandable: { when: { accessor: 'hasDetails' } }` limits it to some rows: the others keep a
  disabled, ghosted toggle so the column stays aligned and it is obvious there is nothing to open.
  A table given no `renderDrawer` has nothing to open at all, so every toggle is disabled.
- `features.grouping: { by: 'status', collapsible: true }` renders section rows between adjacent
  rows sharing a value. Pass data sorted by that column.
- `group: 'Location'` on adjacent columns merges their headers under one title.

### Sticky headers

```tsx
const schema = {
  features: { stickyHeader: true },
  …
};

<DataTable schema={schema} data={devices} stickyOffset='56px' />
```

- `features.stickyHeader` keeps the column header at the top of the screen once the page has
  scrolled the table that far. It leaves with the table's last row. The table still scrolls
  sideways in its own box, and pinned columns stay pinned.
- `stickyOffset` is how far below the top of the screen it rests: the height of a bar fixed
  across the top of the product. To set it once for every table, set the theme's
  `--table-sticky-offset` (`:root { --table-sticky-offset: 56px; }`).
- `features.grouping.stickyGroupHeader` keeps each group's header in view as well. It rests under
  the column header when that is sticky, and at the offset when it is not.
- Give the table a height (`maxHeight='420px'`) and it scrolls inside itself. The header then
  stays at the top of the table, and the offset does not apply.

**How it stays at the top of the screen.** `position: sticky` cannot do it for a table that
scrolls sideways: inside a box that scrolls, it only ever sticks to that box. So the header is
moved by a scroll-driven animation, in the stylesheet alone, by exactly as far as the page has
scrolled. Two limits follow:

| | What happens |
|---|---|
| Group headers that stick to the screen (`stickyGroupHeader`, no `maxHeight`) | The table does not scroll sideways by itself, and pinned columns in it are plain columns. Each group would have to be measured for it to do both. Give the table a `maxHeight` if it needs both |
| A browser without scroll-driven animations (before Chrome 115, Safari 26, Firefox 159) | The same: the header still sticks, and the table does not scroll sideways by itself |

## `DataTable` props

All [`TableOptions`](./schema.md#runtime-options-that-are-not-schema) plus:

| Prop | Type | Purpose |
|---|---|---|
| `cells` | `Record<string, CellRenderer>` | Cell type name → renderer. Merged over the built-in `text`. |
| `slots` | `{ loading?, empty?, error? }` | Content for non-idle states. |
| `labels` | `Partial<TableLabels>` | Accessible names for controls with no visible text (English defaults). |
| `getRowHints` | `(row) => { tone?, state? }` | Row-level presentation hints. |
| `activeRowKey` | `string` | The row open elsewhere on the screen, in a side panel or a quick view: highlighted, and marked `aria-current`. The screen holds it (set when the panel opens, cleared when it closes). Not selection, which is the rows ticked. |
| `renderDrawer` | `(row) => ReactNode` | Content for an open row's drawer. Without it an expandable table's toggles are disabled. |
| `renderGroupHeader` | `(group) => ReactNode` | Custom group section label. |
| `maxHeight` | `string` | A height for the table to scroll in. Without it the table is as tall as its rows and the page scrolls. A sticky header stays at the top of whichever scrolls. |
| `stickyOffset` | `string` | How far below the top of the screen a sticky header rests, e.g. the height of a bar fixed across the top. For every table at once, set the theme's `--table-sticky-offset`. No effect in a table with `maxHeight`. |
| `className`, `style`, `id`, … | `div` props | Forwarded to the root. |

### Cell renderer signature

```ts
type CellRenderer<TRow> = (ctx: {
  value: unknown;            // resolved through the column accessor
  row: Row<TRow>;            // key, index, original, getValue()
  column: ColumnSchema;
  table: TableHandle<TRow>;         // what useTable returns
  options: Record<string, unknown>;  // column.cell.options
  emit: (action: string, detail?: unknown) => void;  // reaches onCellAction
}) => ReactNode;
```

A cell renderer is a plain function: it is called while its row is drawn, so it must not call
hooks itself. A cell that needs hooks returns a component:
`custom: (context) => <MyCell {...context} />`.

## Composing from the parts

For a structure `DataTable` does not offer, arrange the parts yourself. `useTable` holds the
table's state; `Table.Root` passes it to the parts inside.

```tsx
const table = useTable({ schema, data });
const sites = [...new Set(table.rows.map((row) => row.original.site))];

<Table.Root table={table} cells={cells}>
  <Table.Scroll>
    <Table.Element>
      <Table.Head />
      {sites.map((site) => {
        const rows = table.rows.filter((row) => row.original.site === site);
        return (
          <Table.Body key={site}>
            <Table.GroupRow group={{ key: site, value: site, rows, isCollapsed: false }} />
            {rows.map((row) => <Table.Row key={row.key} row={row} />)}
          </Table.Body>
        );
      })}
    </Table.Element>
  </Table.Scroll>
</Table.Root>
```

This example runs in Storybook (Components → Table → Parts); its file is
`packages/table/src/examples/SiteSections.tsx`.

Parts: `Table.Root`, `.Scroll`, `.Element`, `.Head`, `.HeaderCell`, `.Body`, `.Row`, `.Cell`,
`.GroupRow`, `.Drawer`, `.Status`. Each accepts its native element's props, draws its usual
content when given no children, and draws your children instead when given some. They are only
exposed through the `Table` namespace so their names never collide with the `Row` and `Cell`
types. `DataTable` is these same parts in the standard arrangement.

The schema still says what the columns and cells are. What you write yourself is the
arrangement.

The expand toggles are enabled by `renderDrawer` on `Table.Root`. Give it there even when you
place `Table.Drawer` yourself.

### What `useTable` returns

`useTable(options)` takes the same options as `DataTable` (schema, data, `state`, the
`on…Change` callbacks, `status`, sorting options) and returns:

| | |
|---|---|
| `schema`, `state`, `status` | What the table was given, and its state as it stands. `status` is `empty` when none was given and there are no rows |
| `rows`, `groups` | The rows to draw, in order, and the same rows in their groups when the schema groups them |
| `columns`, `headerGroups`, `pinLayout` | The columns to draw (hidden ones left out, pinned ones at their edge), the titles above them, and where each pinned column sticks |
| `selection` | `'none'`, `'some'` or `'all'` |
| `toggleSort(columnId)` | What a click on a header does |
| `toggleRowSelected(key, value?)`, `toggleAllRowsSelected(value?)` | Select and deselect |
| `toggleExpanded(key, value?)`, `toggleGroupCollapsed(groupKey, value?)` | Open and close a row's drawer or a group |
| `rootAttributes`, `getHeaderCellAttributes(columnId)`, `getCellAttributes(columnId)`, `getRowAttributes(row, hints?)` | The attributes each part carries (the [DOM contract](./dom-contract.md)) |

It is a new object whenever the table would draw differently (new state, new data, a changed
option), and only then. Treat it like any React value: pass it to a memoised component or list it
in a dependency array and it stays up to date.

Hidden and pinned columns start from the schema. To change them while the table is shown, hold
that part of the state yourself and pass it in `state`, as with sorting.

## Appearance

A table has two appearances, chosen in the schema with `features.appearance`.

| | `open` (default) | `boxed` |
|---|---|---|
| Container | none: no border, no radius | bordered box with rounded corners |
| Surface | none: the page shows through | its own, with a header band |
| Lines | hairline under the header and between rows, starting at the first text column (a column's `divider` changes that) | full-width row lines |
| Selected rows | shown by the checkbox | checkbox and a tinted row |
| Controls and text | outlined checkboxes, lighter body text, quiet status badges | the browser's checkboxes, heavier text, coloured badges |

Both use the same markup; the only difference is `data-appearance` on the root.

**What an open table sits on.** Parts that stay put while the rest scrolls (a sticky header, pinned
columns, the select and expand columns) have to be opaque, or scrolled content would show through
them. They paint `--table-surface-background`, which defaults to the page background
(`--main-background-gradient`). When a table sits on something else, say so:

```css
@layer overrides {
  .my-panel [data-ui='table'] {
    --table-surface-background: var(--grey-2);
  }
}
```

**A different tint for ticked rows in every open table** is two tokens:

```css
:root {
  --table-open-row-selected-background: var(--primary-a3);
  --table-open-row-selected-hover-background: var(--primary-a4);
}
```

**Media columns.** `thumbnail` and `icon` columns have half the usual side padding (in the header
too) and an icon sits in the middle of its column, so the column's `width` alone sets the spacing.

The colours that differ between the appearances are a token per appearance,
`--table-open-<thing>` and `--table-boxed-<thing>` (`--table-open-row-hover-background`); the
table takes its appearance's token into its own value, `--_<thing>` (`--_row-hover-background`).
Colours that do not differ are one token (`--table-accent-color`).

## Overriding styles

Target the un-hashed parts from the [DOM contract](./dom-contract.md) in an `overrides` layer,
declared after the kit's (the README's "Styling: layers and overrides"). For one table, set the
table's own values, `--_<thing>`. The Table page's example "Customised by a product" draws a
table changed this way beside a standard one.

```css
@layer component, overrides;

@layer overrides {
  /* Colour: the table's own values, which it otherwise takes from the theme's tokens. */
  [data-ui='table'].my-table {
    --_header-background: var(--primary-2);
    --_row-hover-background: var(--primary-3);
  }

  /* Structure: the same way. */
  [data-ui='table'].my-table[data-density='compact'] {
    --_row-height: 32px;
  }

  /* A project-specific tone: a row's own background. */
  [data-ui='table-row'][data-tone='maintenance'] {
    --_row-background: var(--orange-3);
  }
}
```

The table's sizes are tokens in the theme, one set per density and per appearance, so a product
can change them for every table at once:

```css
:root {
  --table-normal-row-height: 44px;
  --table-compact-row-height: 32px;
}
```

| The table's own value | Theme tokens it is set from |
|---|---|
| `--_row-height` | `--table-normal-row-height` 48px · `--table-compact-row-height` 36px · `--table-comfortable-row-height` 56px |
| `--_cell-padding-x` | `--table-normal-cell-padding-x` 12px · `--table-compact-cell-padding-x` 8px · `--table-comfortable-cell-padding-x` 16px |
| `--_font-size` | `--table-normal-font-size` 14px · `--table-compact-font-size` 13px · `--table-comfortable-font-size` 14px |
| `--_header-font-size` | `--table-open-header-font-size` 14px · `--table-boxed-header-font-size` 13px |
| `--_header-letter-spacing` | `--table-open-header-letter-spacing` 0.4px · `--table-boxed-header-letter-spacing` 0.02em |
| `--_cell-font-weight` | `--table-open-cell-font-weight` 400 · `--table-boxed-cell-font-weight` 500 |
| `--_radius` | `--table-open-radius` 0px · `--table-boxed-radius` 4px |
| `--table-border-width`, `--table-utility-width` | used as they are: 1px, 40px |
| `--_sticky-offset` | `--table-sticky-offset` 0px, or the table's `stickyOffset`: how far below the top of the screen a sticky header rests |

Change a theme token to change every table of that density or appearance. Set the table's own
value, the left-hand name, on one table (as in the block above) to change only that table.

## Without React

This package is React. A kit with no framework is to be ported from this one into a repository
of its own ([the plan](../../plans/react-first-with-ported-vanilla.md)); it will use the same
schema, the same stylesheet, the same rules (`@future-standard-ui/table/core`, which has no React
in it) and the same recorded stories.

What already works with no React: `@future-standard-ui/table/core` loads anywhere, for example
on a server that validates a schema or sorts rows the way the table does.

## Accessibility

Semantic `<table>`, `<th scope>`, `aria-sort` on sortable headers, `aria-selected` /
`aria-expanded` on rows, `aria-current` on the active row, `aria-busy` on the body while loading, labelled selection and expand
controls, `:focus-visible` rings on every interactive part.

## Known limits

- A table whose **group headers** stick to the screen does not scroll sideways by itself, and
  the same goes for any sticky header in a browser without scroll-driven animations
  ([sticky headers](#sticky-headers)).
- While one sticky group header gives way to the next, the two overlap for a moment: the next
  slides over the last. Making the next push the last away needs each group measured by a
  script; it cannot be done in the stylesheet.
- Columns sharing a header group must share `visibleFrom` / `visibleUntil`; pinned columns have
  neither, and inner pinned columns need `width`. The validator enforces all three.
- Widths are CSS lengths (`px`, `%`, `rem`); there is no `fr`.
- A table inside another table's drawer keeps its own density and its own stacking, but takes
  the outer table's colours when the outer one is `boxed`.
- Verified in Chromium; Safari and Firefox passes are pending.

## Migration from `TypeTable` (scorer-ui-kit)

| Old | New |
|---|---|
| `columnConfig[i]` ↔ `row.columns[i]` positional pairs | Columns keyed by `id`, cells resolve values via `accessor` |
| `cellStyle: 'highImportance'` | `emphasis: 'high'` |
| `hasStatus` / `hasThumbnail` / `hasTypeIcon` flags | Ordinary columns with `cell: { type: 'status' \| 'thumbnail' \| 'icon' }` |
| `customComponent` per cell | Registered cell type, or `<Table.Cell>` children |
| `rows={[{ columns: [] }]}` for empty | `data={[]}` + `slots.empty` |
| `key=` remount on sort | Controlled `state.sorting` / `onSortingChange` |
| `selectCallback` / `toggleAllCallback` | `onRowSelectionChange` with a key → boolean record |
| Header-only + headerless tables for groups | `features.grouping` or multiple `<Table.Body>` |
| `nth-child` selectors into kit DOM | `[data-ui="…"]` parts in `@layer overrides` |
