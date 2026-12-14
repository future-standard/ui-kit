/**
 * DOM contract — the attributes every renderer (React, vanilla, anything else) must emit so the
 * shared CSS module and consumer overrides work identically regardless of framework.
 *
 * Rules, matching the CSS-modules pattern used across the kit:
 *  - `data-ui` names the part and is never hashed. It is the documented override hook.
 *  - Booleans are presence attributes: `'true'` when on, `undefined` (omitted) when off.
 *  - Enumerations are string values (`data-align="end"`).
 *  - `aria-*` and explicit `role`s are emitted alongside so accessibility is not left to each
 *    renderer. Roles matter because the stacked (card) layout changes `display` on table parts,
 *    which strips implicit table semantics in some browsers. Renderers set `role="table"` on the
 *    table element and `role="rowgroup"` on head and body themselves.
 *
 * Renderers must drop attributes whose value is `undefined`.
 */

import { getColumnPin, type PinLayout } from './columns';
import type { Row } from './rowModel';
import { type ColumnSchema, resolveFeatures, type TableSchema } from './schema';
import { getColumnSort } from './sorting';
import type { TableState } from './state';

/** Part names. Values are the `data-ui` attribute values. */
export const PARTS = {
  root: 'table',
  scroll: 'table-scroll',
  element: 'table-element',
  head: 'table-head',
  headerRow: 'table-header-row',
  groupHeaderRow: 'table-group-header-row',
  groupHeaderCell: 'table-group-header-cell',
  headerCell: 'table-header-cell',
  sortButton: 'table-sort-button',
  selectAll: 'table-select-all',
  body: 'table-body',
  row: 'table-row',
  groupRow: 'table-group-row',
  cell: 'table-cell',
  selectRow: 'table-select-row',
  expandToggle: 'table-expand-toggle',
  drawer: 'table-drawer',
  status: 'table-status',
} as const;

export type Part = (typeof PARTS)[keyof typeof PARTS];

/** Async state of the data the table is showing. Rendered as `data-status` on the root. */
export type TableStatus = 'idle' | 'loading' | 'empty' | 'error';

export type Attributes = Record<string, string | undefined>;

const flag = (on: boolean | undefined): 'true' | undefined => (on ? 'true' : undefined);

/**
 * How the table relates to scrolling. `contained` wraps the table in a scroll container of its
 * own, which lets it scroll sideways and pin columns, but means a sticky header can only stick
 * to that container (give it a height with `maxHeight`). `page` has no wrapper: the table takes
 * part in the page's scroll, the header sticks to the page (or the nearest scrolling ancestor),
 * `--table-sticky-offset` below its top, and pinned columns are ignored.
 */
export type TableLayout = 'contained' | 'page';

/**
 * The layout a table takes when it is not told one. A table with a sticky header, or sticky
 * group headers, and no height of its own to scroll in takes `page`: sticking to the page is
 * the only way they can stick. Every other table takes `contained`.
 *
 * A header cannot both stick to the page and sit inside a box that scrolls sideways; that is a
 * limit of CSS, and it is why the two layouts exist.
 */
export const resolveLayout = (
  schema: TableSchema,
  { layout, maxHeight }: { layout?: TableLayout; maxHeight?: string } = {}
): TableLayout => {
  if (layout) return layout;
  const features = resolveFeatures(schema);
  const sticky = features.stickyHeader || features.grouping?.stickyGroupHeader === true;
  return sticky && maxHeight === undefined ? 'page' : 'contained';
};

export type RootAttributeOptions = {
  status?: TableStatus;
  layout?: TableLayout;
};

export const getRootAttributes = (
  schema: TableSchema,
  { status = 'idle', layout = 'contained' }: RootAttributeOptions = {}
): Attributes => {
  const features = resolveFeatures(schema);
  return {
    'data-ui': PARTS.root,
    'data-layout': layout,
    'data-table-id': schema.id,
    'data-density': features.density,
    'data-appearance': features.appearance,
    'data-selection': features.selection === 'none' ? undefined : features.selection,
    'data-zebra': flag(features.zebra),
    'data-sticky-header': flag(features.stickyHeader),
    'data-expandable': flag(Boolean(features.expandable)),
    'data-grouped': flag(features.grouping !== undefined),
    'data-sticky-group-header': flag(features.grouping?.stickyGroupHeader),
    'data-stacked-below': features.stacked?.below,
    'data-status': status,
  };
};

/** The `<table>` element. */
export const getElementAttributes = (): Attributes => ({ 'data-ui': PARTS.element, role: 'table' });

/** The `<thead>`. */
export const getHeadAttributes = (): Attributes => ({ 'data-ui': PARTS.head, role: 'rowgroup' });

/** The `<tbody>`; `busy` while data is loading. */
export const getBodyAttributes = ({ busy = false }: { busy?: boolean } = {}): Attributes => ({
  'data-ui': PARTS.body,
  role: 'rowgroup',
  'aria-busy': flag(busy),
});

/** Attributes shared by a column's header cell and body cells. */
const getColumnAttributes = (
  column: ColumnSchema,
  pinning: TableState['columnPinning'],
  pin: PinLayout | undefined
): Attributes => ({
  'data-column': column.id,
  'data-align': column.align ?? 'start',
  'data-emphasis': column.emphasis ?? 'normal',
  'data-pin': pin?.side ?? getColumnPin(column.id, pinning),
  'data-pin-edge': flag(pin?.edge),
  'data-visible-from': column.visibleFrom,
  'data-visible-until': column.visibleUntil,
});

export const getHeaderCellAttributes = (
  column: ColumnSchema,
  state: Pick<TableState, 'sorting' | 'columnPinning'>,
  pin?: PinLayout
): Attributes => {
  const sort = getColumnSort(state.sorting, column.id);
  const direction = sort ? (sort.desc ? 'desc' : 'asc') : undefined;
  return {
    'data-ui': PARTS.headerCell,
    role: 'columnheader',
    ...getColumnAttributes(column, state.columnPinning, pin),
    // The kind of cell this column holds, so a header can be styled to match its column.
    'data-cell-type': column.cell?.type ?? 'text',
    'data-sortable': flag(column.sortable),
    'data-sort': direction,
    'aria-sort': column.sortable
      ? direction === 'asc'
        ? 'ascending'
        : direction === 'desc'
          ? 'descending'
          : 'none'
      : undefined,
  };
};

export const getCellAttributes = (
  column: ColumnSchema,
  state: Pick<TableState, 'columnPinning'>,
  pin?: PinLayout
): Attributes => ({
  'data-ui': PARTS.cell,
  role: 'cell',
  ...getColumnAttributes(column, state.columnPinning, pin),
  'data-cell-type': column.cell?.type ?? 'text',
  // Stacked (card) layout shows this beside the value via CSS `attr(data-label)`.
  'data-label': column.header,
});

export type RowAttributeOptions = {
  /**
   * Consumer-supplied semantic colouring, e.g. `'warning'`, `'muted'`. The CSS module styles a
   * small set; projects may add their own in an override layer.
   */
  tone?: string;
  /** Consumer-supplied lifecycle hint, e.g. `'pending'`, `'disabled'`. Replaces per-cell dimming hacks. */
  state?: string;
  /**
   * Whether the table has content to show in a row's drawer. `false` for an expandable table
   * that is given none: then no row can open, and none is announced as expandable. Default
   * `true`.
   */
  hasDrawer?: boolean;
};

export const getRowAttributes = <TRow>(
  row: Row<TRow>,
  schema: TableSchema,
  { tone, state, hasDrawer = true }: RowAttributeOptions = {}
): Attributes => {
  const selectable = resolveFeatures(schema).selection !== 'none';
  // A row opens only when its own rule allows it and there is something to show.
  const canOpen = row.canExpand && hasDrawer;
  return {
    'data-ui': PARTS.row,
    role: 'row',
    'data-key': row.key,
    'data-index': String(row.index),
    'data-selected': flag(row.isSelected),
    'data-expanded': flag(canOpen && row.isExpanded),
    'data-tone': tone,
    'data-state': state,
    'aria-selected': selectable ? String(row.isSelected) : undefined,
    // Only rows that can open a drawer are announced as expandable.
    'aria-expanded': canOpen ? String(row.isExpanded) : undefined,
  };
};

/** Remove `undefined` values so renderers can spread the result straight onto an element. */
export const compactAttributes = (attributes: Attributes): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(attributes)) {
    if (value !== undefined) out[key] = value;
  }
  return out;
};
