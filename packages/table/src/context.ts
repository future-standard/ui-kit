import type {
  CellActionEvent,
  Row,
  RowGroup,
  RowHints,
  TableInstance,
  TableLabels,
  TableViewOptions,
  ViewCellContext,
  ViewChild,
} from '@future-standard-ui/table-core';

// These are defined once, in the core, and shared by every renderer.
export {
  type CellActionEvent,
  defaultLabels,
  type RowHints,
  type TableLabels,
} from '@future-standard-ui/table-core';

import { createContext, type ReactNode, useContext } from 'react';

/** Everything a cell renderer can see. The same context framework-free cells receive. */
export type CellContext<TRow = unknown> = ViewCellContext<TRow>;

/**
 * A cell: a function from its context to content. It may return a React node, or a framework-free
 * description (what the standard cells return), which the table draws.
 */
export type CellRenderer<TRow = unknown> = (context: CellContext<TRow>) => ReactNode | ViewChild;

/** Cell type name → renderer. Looked up by `column.cell.type`. */
export type CellRenderers<TRow = unknown> = Record<string, CellRenderer<TRow>>;

/** Content for the non-idle states. Rendered inside the table (or as an overlay while rows are present). */
export type TableSlots = {
  loading?: ReactNode;
  empty?: ReactNode;
  error?: ReactNode;
};

export type TableContextValue<TRow = unknown> = {
  table: TableInstance<TRow>;
  /** Everything below in the core's terms: what the parts pass to the core's descriptions. */
  view: TableViewOptions<TRow>;
  cells: CellRenderers<TRow>;
  slots: TableSlots;
  labels: TableLabels;
  getRowHints?: (row: Row<TRow>) => RowHints | undefined;
  renderDrawer?: (row: Row<TRow>) => ReactNode;
  renderGroupHeader?: (group: RowGroup<TRow>) => ReactNode;
  onCellAction?: (event: CellActionEvent<TRow>) => void;
};

// biome-ignore lint/suspicious/noExplicitAny: the row type is erased at the context boundary and re-applied by useTableContext<TRow>().
export const TableContext = createContext<TableContextValue<any> | null>(null);

export const useTableContext = <TRow = unknown>(): TableContextValue<TRow> => {
  const value = useContext(TableContext);
  if (!value) {
    throw new Error('Table primitives must be rendered inside <Table.Root>.');
  }
  return value as TableContextValue<TRow>;
};
