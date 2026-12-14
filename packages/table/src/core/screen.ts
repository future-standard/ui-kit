/**
 * What a screen supplies to a table, or receives from it, that is the same however the table is
 * drawn: what a cell can see, the actions cells report, accessible labels, row hints.
 */
import type { RowAttributeOptions } from './domContract';
import type { Row } from './rowModel';
import type { ColumnSchema } from './schema';
import type { TableInstance } from './table';

/** Something a cell wants the screen to do: an action button, a switch flip, a link without a URL. */
export type CellActionEvent<TRow = unknown> = {
  /** Action id from the cell's schema options (e.g. `'delete'`), or the cell type for implicit ones (`'switch'`). */
  action: string;
  row: Row<TRow>;
  column: ColumnSchema;
  /** Action-specific payload, e.g. the new checked state of a switch. */
  detail?: unknown;
};

/** Everything a cell can see. */
export type CellContext<TRow = unknown> = {
  value: unknown;
  row: Row<TRow>;
  column: ColumnSchema;
  table: TableInstance<TRow>;
  /** `column.cell.options` from the schema, or `{}`. */
  options: Record<string, unknown>;
  /** Report an action to the screen's `onCellAction`. No-op when none is registered. */
  emit: (action: string, detail?: unknown) => void;
};

/**
 * Accessible names for controls that have no visible text. English defaults are provided because
 * these are never shown; override them for localised products.
 */
export type TableLabels = {
  selectAll: string;
  selectRow: (row: Row<never>) => string;
  expandRow: string;
  collapseRow: string;
  expandColumn: string;
};

export const defaultLabels: TableLabels = {
  selectAll: 'Select all rows',
  selectRow: (row) => `Select row ${row.key}`,
  expandRow: 'Expand row',
  collapseRow: 'Collapse row',
  expandColumn: 'Expand',
};

/** Per-row presentation hints surfaced as `data-tone` / `data-state` on the row. */
export type RowHints = RowAttributeOptions;
