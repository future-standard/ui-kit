# Table — Standard Cells

`@future-standard-ui/table-cells` provides the cells real screens need, each configured from plain
JSON in the column's `cell.options`. The package is framework-free: every cell is written once, as
a description of its content, and the React table and the plain-DOM table both draw it. Interactions (action buttons, switches, links
without a URL) reach the screen through one callback, `onCellAction`, so the schema stays
serialisable and behaviour is wired once.

```tsx
import { createTableCells } from '@future-standard-ui/table-cells';

const cells = createTableCells({ locale: 'ja-JP', timeZone: 'Asia/Tokyo', icons: { play: <PlayIcon /> } });

<DataTable schema={schema} data={rows} cells={cells} onCellAction={({ action, row }) => …} />
```

`createTableCells(config)` returns a map of cell type → cell that you can spread and extend with
project-specific types. `standardCells` is the default-configured set. Pass the same map to
`DataTable` or to `mountTable`.

Styles: `import '@future-standard-ui/table-cells/styles.css'` once (the `tables` and `ui-kit`
meta-packages do it for you).

| `config` | Purpose |
|---|---|
| `locale`, `timeZone` | Defaults for numbers and dates (per-column `options.locale` / `options.timeZone` override). |
| `icons` | Named icons used by `icon` cells and action buttons. With the React table each is any React node; with the plain-DOM table each is a description (`h('svg', …)` or JSX, see below), because one icon is drawn in many rows. The kit has no icon dependency; pass your own. The kit's standard set is **Lucide**: `icons: { edit: <Pencil size={16} />, delete: <Trash2 size={16} /> }` from `lucide-react` (see `apps/dev/src/examples/table/icons.tsx`). |
| `placeholder` | Rendered for empty values. Default `—`. Text, a description, or a React node with the React table. |
| `now` | Injectable clock for relative timestamps. |

## Conditions

Several options accept a **condition**, a JSON-safe test against the row:

```json
{ "accessor": "fileStatus", "equals": "completed" }
{ "accessor": "role", "in": ["admin", "owner"] }
{ "accessor": "lockedBy", "not": null }
{ "accessor": "archived", "truthy": false }
```

## Cell types

| `cell.type` | Value | Options | Emits |
|---|---|---|---|
| `text` | anything | — | |
| `number` | number | `unit`, `digits`, `locale`, `intl` (`Intl.NumberFormat` options) | |
| `bytes` | bytes | `digits`, `locale` → `61.8 MB` (1000-based) | |
| `duration` | seconds | — → `05:05` / `1:02:05` | |
| `boolean` | boolean | `yes`, `no` labels | |
| `timestamp` | ISO string / epoch / Date | `primary: 'time' \| 'date' \| 'relative'`, `secondary: 'date' \| 'time' \| 'relative' \| 'none'` (under a relative first line the second line is the date), `bold`, `time` / `date` (`Intl.DateTimeFormat` options), `locale`, `timeZone`. Renders a `<time datetime>`. | |
| `multiline` | (row) | `lines: [{ accessor, emphasis?, prefix? }]` | |
| `composite` | (row) | `parts: [{ accessor, label?, unit? }]`, `separator` | |
| `status` | string key | `tones: { key: tone }`, `labels: { key: text }`, `variant: 'dot' \| 'badge'` | |
| `thumbnail` | URL | `width` (px, default 64), `aspectRatio` (default `"16/9"`; also `"4/3"`, `"1/1"`, `"4:3"` or a number), `height` (px; wins over `aspectRatio` when given), `altAccessor`. Empty → placeholder block of the same size. | |
| `link` | label text | `href` template (`'/cameras/{camera.id}'`, dot paths in braces, URL-encoded), `target`, `action`. Without `href` renders a button. | `action` or `navigate:<columnId>` |
| `actions` | (row) | `actions: [{ id, label, icon?, design?: 'default' \| 'danger', iconOnly?, enabledWhen?, visibleWhen? }]` | the action `id` |
| `switch` | boolean | `label`, `enabledWhen`, `action` | `action` or `switch`, `detail` = new checked state |
| `progress` | number | `max` or `maxAccessor`, `thresholds: [{ from, tone }]`, `showValue`, `valueFormat: 'percent' \| 'raw'`, `unit`, `digits`, `label` | |
| `truncate` | string | `maxWidth`. Full text in `title`. | |
| `icon` | icon name | `icons: { value: iconName }` remap, `labels: { value: text }` | |

Tones: `neutral` `info` `success` `warning` `danger`, coloured by the `--table-cell-tone-*` aliases.

## Handling actions

```tsx
onCellAction={({ action, row, detail }) => {
  switch (action) {
    case 'play':     return openPlayer(row.original);
    case 'delete':   return confirmDelete(row.original);
    case 'switch':   return setEnabled(row.original.id, detail as boolean);
    case 'navigate:camera': return navigate(`/cameras/${row.original.camera.id}`);
  }
}}
```

One handler per screen, keyed by action id, replaces the per-cell `customComponent` closures of
the old kit. Screens that use a router give `link` cells no `href` and navigate in the handler.

## Parts and overrides

Each cell kind emits `data-ui="cell-<kind>"` (`cell-status`, `cell-actions`, …) and state as
`data-*` (`data-tone`, `data-variant`, `data-action`, `data-design`). Override in
`@layer overrides` as with the table itself. Colours come from `--table-cell-*` and the existing
`--switch-*` aliases in the theme.

## Writing your own

A cell is a function. It receives `{ value, row, column, table, options, emit }` and returns its
content. Keep it pure, read options from the schema, and `emit` anything the screen must act on.

**For one React product**, return text or React nodes:

```tsx
const cells = {
  ...createTableCells(),
  kilopost: ({ value, options }) => `${Number(value).toFixed(1)} ${options.unit ?? 'km'}`,
  owner: ({ row }) => <Avatar user={row.original.owner} />,   // hooks go inside the component
};
```

**For both renderers** (a cell that belongs in the kit, or in a project that must run without
React), write it as a description. The standard cells in `packages/table-cells/src/cells/` are all
written this way. It is JSX, but it is not React: it compiles to plain objects.

```tsx
// tsconfig.json: "jsx": "react-jsx", "jsxImportSource": "@future-standard-ui/view"
// (or, for one file, a first line of: /** @jsxImportSource @future-standard-ui/view */)
import type { ViewCell } from '@future-standard-ui/table-core';

export const kilopostCell: ViewCell = ({ value, options, emit }) => (
  <button type='button' class='kilopost' onClick={() => emit('open-map')}>
    {Number(value).toFixed(1)}
    <span class='unit'>{String(options.unit ?? 'km')}</span>
  </button>
);
```

What differs from React's JSX, on purpose:

| | In a description | In React |
|---|---|---|
| Attribute names | HTML: `class`, `colspan`, `datetime`, `stroke-width` | `className`, `colSpan`, `dateTime`, `strokeWidth` |
| `style` | CSS property names: `'min-width'`, `'--table-cell-thumbnail-width'` | camelCase |
| Handlers | `onClick`, `onChange`, given `{ checked, value }` | React's event object |
| State and hooks | None. A function used as a tag is called once with its props | Components with state |
| Result | A plain object any renderer can draw | A React element |

Without JSX (a page with no build step), the same thing is
`h('button', { attrs: { type: 'button', class: 'kilopost' }, on: { click } }, …)`.
