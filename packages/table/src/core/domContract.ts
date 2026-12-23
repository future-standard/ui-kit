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
import { type ColumnSchema, resolveFeatures, resolveStacked, type TableSchema } from './schema';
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
  // Inside those: every part has a name, for a product's styles and a port's tests.
  headerLabel: 'table-header-label',
  sortIcon: 'table-sort-icon',
  sortUp: 'table-sort-up',
  sortDown: 'table-sort-down',
  utilityHeader: 'table-utility-header',
  utilityCell: 'table-utility-cell',
  cellContent: 'table-cell-content',
  groupCell: 'table-group-cell',
  groupToggle: 'table-group-toggle',
  groupCount: 'table-group-count',
  drawerCell: 'table-drawer-cell',
  drawerContent: 'table-drawer-content',
  statusCell: 'table-status-cell',
  statusContent: 'table-status-content',
  statusOverlay: 'table-status-overlay',
} as const;

export type Part = (typeof PARTS)[keyof typeof PARTS];

/** Async state of the data the table is showing. Rendered as `data-status` on the root. */
export type TableStatus = 'idle' | 'loading' | 'empty' | 'error';

export type Attributes = Record<string, string | undefined>;

const flag = (on: boolean | undefined): 'true' | undefined => (on ? 'true' : undefined);

/**
 * What scrolls up and down. `page`: the table is as tall as its rows and the page scrolls; a
 * sticky header stays at the top of the screen, `--table-sticky-offset` below it. `contained`:
 * the table has a height of its own (`maxHeight`) and scrolls inside itself; a sticky header
 * stays at the top of the table. Either way the table scrolls sideways in its own box.
 */
export type TableLayout = 'contained' | 'page';

/** The layout a table has: `contained` when it is given a height of its own, `page` otherwise. */
export const resolveLayout = (maxHeight?: string): TableLayout =>
  maxHeight === undefined ? 'page' : 'contained';

export type RootAttributeOptions = {
  status?: TableStatus;
  /** A height the table is given to scroll in. It decides `data-layout`. */
  maxHeight?: string;
};

export const getRootAttributes = (
  schema: TableSchema,
  { status = 'idle', maxHeight }: RootAttributeOptions = {}
): Attributes => {
  const features = resolveFeatures(schema);
  return {
    'data-ui': PARTS.root,
    'data-layout': resolveLayout(maxHeight),
    'data-table-id': schema.id,
    'data-density': features.density,
    'data-appearance': features.appearance,
    'data-selection': flag(features.selection),
    'data-zebra': flag(features.zebra),
    'data-sticky-header': flag(features.stickyHeader),
    'data-expandable': flag(Boolean(features.expandable)),
    'data-grouped': flag(features.grouping !== undefined),
    'data-sticky-group-header': flag(features.grouping?.stickyGroupHeader),
    'data-stacked-below': resolveStacked(schema)?.below,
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
  pin: PinLayout | undefined,
  divider: boolean
): Attributes => ({
  'data-column': column.id,
  // Whether the column draws the line under its row: see `getColumnsWithoutDivider`.
  'data-divider': divider ? undefined : 'none',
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
  pin?: PinLayout,
  divider = true
): Attributes => {
  const sort = getColumnSort(state.sorting, column.id);
  const direction = sort ? (sort.desc ? 'desc' : 'asc') : undefined;
  return {
    'data-ui': PARTS.headerCell,
    role: 'columnheader',
    ...getColumnAttributes(column, state.columnPinning, pin, divider),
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
  pin?: PinLayout,
  divider = true
): Attributes => ({
  'data-ui': PARTS.cell,
  role: 'cell',
  ...getColumnAttributes(column, state.columnPinning, pin, divider),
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
  /**
   * Whether this is the row open elsewhere on the screen: in a side panel or a quick view. It is
   * highlighted and announced as the current one (`aria-current`). Not the same as selected: a
   * table can have rows ticked and another open.
   */
  active?: boolean;
};

export const getRowAttributes = <TRow>(
  row: Row<TRow>,
  schema: TableSchema,
  { tone, state, hasDrawer = true, active }: RowAttributeOptions = {}
): Attributes => {
  const selectable = resolveFeatures(schema).selection;
  // A row opens only when its own rule allows it and there is something to show.
  const canOpen = row.canExpand && hasDrawer;
  return {
    'data-ui': PARTS.row,
    role: 'row',
    'data-key': row.key,
    'data-index': String(row.index),
    'data-selected': flag(row.isSelected),
    'data-active': flag(active),
    'data-expanded': flag(canOpen && row.isExpanded),
    'data-tone': tone,
    'data-state': state,
    'aria-selected': selectable ? String(row.isSelected) : undefined,
    'aria-current': active ? 'true' : undefined,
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
