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
Components → Table and Table cells). Background: [the table plan](../../plans/table.md).

> **A table with no framework** is not part of this repository on the branch
> `feature/react-first`: a vanilla kit is to be ported from this one into its own repository
> ([plan](../../plans/react-first-with-ported-vanilla.md)). The "Without React" section below,
> and parts of the [DOM contract](./dom-contract.md), describe the earlier framework-free
> packages, which remain on `feature/table-framework-free-core-with-storybook`.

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
  features: { selection: 'multiple', stickyHeader: true },
};

<DataTable schema={schema} data={cameras} clientSorting cells={{ timestamp: TimestampCell }} />
```

The schema is plain JSON — see the [schema reference](./schema.md), the
[quickstart for agents](./schema-quickstart.md), and the machine-readable
`@future-standard-ui/table-core/schema.json`. Anything that needs code (renderers, accessors,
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

```tsx
features: { stacked: { below: 'md' } }
```

Under the `md` container width every row becomes a card: the column header appears as a label
beside each value, the `emphasis: 'high'` column is the card title, and the checkbox and expand
toggle sit in the card header. It is CSS only, so it works in any renderer and with any cell type.
Pinning is meaningless in a stack and is switched off while stacked.

### Drawers, grouping, header groups

- `features.expandable: true` + `renderDrawer={(row) => …}` gives each row a toggle and a drawer.
  `expandable: { when: { accessor: 'hasDetails' } }` limits it to some rows: the others keep a
  disabled, ghosted toggle so the column stays aligned and it is obvious there is nothing to open.
- `features.grouping: { by: 'status', collapsible: true }` renders section rows between adjacent
  rows sharing a value. Pass data sorted by that column.
- `group: 'Location'` on adjacent columns merges their headers under one title.

## `DataTable` props

All [`TableOptions`](./schema.md#runtime-options-that-are-not-schema) plus:

| Prop | Type | Purpose |
|---|---|---|
| `cells` | `Record<string, CellRenderer>` | Cell type name → renderer. Merged over the built-in `text`. |
| `slots` | `{ loading?, empty?, error? }` | Content for non-idle states. |
| `labels` | `Partial<TableLabels>` | Accessible names for controls with no visible text (English defaults). |
| `getRowHints` | `(row) => { tone?, state? }` | Row-level presentation hints. |
| `renderDrawer` | `(row) => ReactNode` | Drawer content for expanded rows. |
| `renderGroupHeader` | `(group) => ReactNode` | Custom group section label. |
| `maxHeight` | `string` | Caps height; the table scrolls internally and a sticky header sticks to it (`contained` layout). |
| `layout` | `'contained' \| 'page'` | `contained` (default) wraps the table in its own horizontal scroll container so pinned columns work. `page` renders no wrapper: the header sticks to the page or nearest scrolling ancestor and pins are ignored. |
| `stickyTop` | `string` | Offset below the scrolling ancestor's edge where a sticky header rests, e.g. the app bar height. `page` layout. |
| `className`, `style`, `id`, … | `div` props | Forwarded to the root. |

### Cell renderer signature

```ts
type CellRenderer<TRow> = (ctx: {
  value: unknown;            // resolved through the column accessor
  row: Row<TRow>;            // key, index, original, getValue()
  column: ColumnSchema;
  table: TableInstance<TRow>;
  options: Record<string, unknown>;  // column.cell.options
  emit: (action: string, detail?: unknown) => void;  // reaches onCellAction
}) => ReactNode | ViewChild;   // a React node, or a framework-free description
```

A cell renderer is a plain function: it is called while the table body is being described, so it
must not call hooks itself. A cell that needs hooks returns a component:
`custom: (context) => <MyCell {...context} />`.

## Primitives

For layouts `DataTable` does not express, compose the parts yourself. Everything reads from the
context that `Table.Root` provides.

```tsx
const table = useTable({ schema, data });

<Table.Root table={table} cells={cells}>
  <Table.Scroll>
    <Table.Element>
      <Table.Head />
      {offices.map((office) => (
        <Table.Body key={office}>
          <Table.Status status='idle'>{office}</Table.Status>
          {rowsFor(office).map((row) => <Table.Row key={row.key} row={row} />)}
        </Table.Body>
      ))}
    </Table.Element>
  </Table.Scroll>
</Table.Root>
```

Parts: `Table.Root`, `.Scroll`, `.Element`, `.Head`, `.HeaderCell`, `.Body`, `.Row`, `.Cell`,
`.GroupRow`, `.Drawer`, `.Status`. Each accepts its native element's props and renders its default
children when given none. They are only exposed through the `Table` namespace so their names never
collide with the core's `Row` / `Cell` model types.

A part does not decide what it contains. It asks the core for the description of that part
(`describeRow`, `describeHeaderCell`, …), draws it, and layers your props and children on it. So a
part looks the same whether `DataTable`, your own composition or the plain-DOM renderer drew it.

`useTable` returns a handle to the table whose identity changes whenever the table would draw
differently (new state, new data, a changed option). Treat it like any React value: pass it to a
memoised component or list it in a dependency array and it stays up to date.

## Appearance

A table has two appearances, chosen in the schema with `features.appearance`.

| | `open` (default) | `boxed` |
|---|---|---|
| Container | none: no border, no radius | bordered box with rounded corners |
| Surface | none: the page shows through | its own, with a header band |
| Lines | hairline under the header and between rows, starting at the first text column | full-width row lines |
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

**Tinting selected rows in an open table** is two tokens:

```css
@layer overrides {
  [data-ui='table'][data-appearance='open'] {
    --table-row-selected-background: var(--primary-a3);
    --table-row-selected-hover-background: var(--primary-a4);
  }
}
```

**Media columns.** `thumbnail` and `icon` columns have half the usual side padding (in the header
too) and an icon sits in the middle of its column, so the column's `width` alone sets the spacing.

To restyle the boxed appearance, override the `--table-boxed-*` tokens; the component maps them
onto the working tokens when `appearance` is `boxed`.

## Overriding styles

Target the un-hashed parts from the [DOM contract](./dom-contract.md) in an `overrides` layer:

```css
@layer component, overrides;

@layer overrides {
  /* Colour: retarget the theme aliases the module reads. */
  [data-ui='table'].my-table {
    --table-header-background: var(--primary-2);
    --table-row-hover-background: var(--primary-3);
  }

  /* Structure: the same way. */
  [data-ui='table'][data-density='compact'] {
    --table-row-height: 32px;
  }

  /* A project-specific tone. */
  [data-ui='table-row'][data-tone='maintenance'] {
    --table-row-background: var(--orange-3);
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

| What the table uses | Theme tokens it is set from |
|---|---|
| `--table-row-height` | `--table-normal-row-height` 48px · `--table-compact-row-height` 36px · `--table-comfortable-row-height` 56px |
| `--table-cell-padding-x` | `--table-normal-cell-padding-x` 12px · `--table-compact-cell-padding-x` 8px · `--table-comfortable-cell-padding-x` 16px |
| `--table-font-size` | `--table-normal-font-size` 14px · `--table-compact-font-size` 13px · `--table-comfortable-font-size` 14px |
| `--table-header-font-size` | `--table-open-header-font-size` 14px · `--table-boxed-header-font-size` 13px |
| `--table-header-letter-spacing` | `--table-open-header-letter-spacing` 0.4px · `--table-boxed-header-letter-spacing` 0.02em |
| `--table-cell-font-weight` | `--table-open-cell-font-weight` 400 · `--table-boxed-cell-font-weight` 500 |
| `--table-radius` | `--table-open-radius` 0px · `--table-boxed-radius` 4px |
| `--table-border-width`, `--table-utility-width` | used as they are: 1px, 40px |

Change a theme token to change every table of that density or appearance. Set the left-hand
name on one table (as in the block above) to change only that table.

## Without React

The table runs with no framework. `mountTable` takes the same schema, data, state options and
callbacks as `DataTable`, draws the table into an element, and updates it in place when its state
changes or you call `update`:

```ts
import { createTableCells } from '@future-standard-ui/table-cells';
import { mountTable } from '@future-standard-ui/table-dom';

const mounted = mountTable(document.querySelector('#cameras'), {
  schema,
  data,
  cells: createTableCells(),
  onCellAction: ({ action, row }) => { /* … */ },
});

mounted.update({ data: nextPage });   // new data, controlled state, status, slots
mounted.table.toggleSort('name');     // the core instance: read state or drive it
mounted.destroy();
```

**Styles.** The framework-free packages never import CSS from JavaScript, so their files load
anywhere. Load three stylesheets: `@future-standard-ui/theme/styles.css` (tokens),
`@future-standard-ui/table-core/styles.css` and `@future-standard-ui/table-cells/styles.css`.

**No bundler.** The built files are plain ES modules. A page can load them with an import map and
nothing else; `apps/plain/` is that page (`pnpm build && pnpm plain`). It contains no React and has
no build step.

**Your own content** (a custom cell, a drawer, a slot) can be:

- text;
- a *description*, built with `h('span', { attrs: { class: 'x' } }, 'text')` or written as JSX in a
  file that uses the core's JSX (see [cells](./cells.md#writing-your-own)). Descriptions are
  updated in place;
- a DOM node you built. It is placed as it is. Return the same node for the same row if it holds
  state (a form, say): a different node replaces the old one.

**Theme.** `getThemeController()` from `@future-standard-ui/theme` switches light and dark with no
framework (`toggle`, `setDark`, `isDark`, `subscribe`).

**Keeping two kits the same.** Every story of the table is recorded
(`packages/table/baselines/`); thirteen are scripted scenarios, with what each step changes and
reports. A table drawn another way is right when it reproduces every file. See
`docs/storybook.md`.

## Accessibility

Semantic `<table>`, `<th scope>`, `aria-sort` on sortable headers, `aria-selected` /
`aria-expanded` on rows, `aria-busy` on the body while loading, labelled selection and expand
controls, `:focus-visible` rings on every interactive part.

## Known limits

- A table cannot both scroll horizontally *and* stick its header to the page: pick `contained`
  (pins, own scroll area, sticky header via `maxHeight`) or `page` (sticky to the page, no pins).
- Columns sharing a header group must share `visibleFrom` / `visibleUntil`; pinned columns have
  neither, and inner pinned columns need `width`. The validator enforces all three.
- Widths are CSS lengths (`px`, `%`, `rem`); there is no `fr`.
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
