import { createContext, type ReactNode, useContext } from 'react';
import type {
  CellActionEvent,
  CellContext,
  Row,
  RowGroup,
  RowHints,
  TableHandle,
  TableLabels,
} from './core';

/** A cell: a function from what it can see (value, row, column options) to what it shows. */
export type CellRenderer<TRow = unknown> = (context: CellContext<TRow>) => ReactNode;

/** Cell type name → renderer. Looked up by `column.cell.type`. */
export type CellRenderers<TRow = unknown> = Record<string, CellRenderer<TRow>>;

/** Content for the non-idle states. Rendered inside the table (or as an overlay while rows are present). */
export type TableSlots = {
  loading?: ReactNode;
  empty?: ReactNode;
  error?: ReactNode;
};

export type TableContextValue<TRow = unknown> = {
  table: TableHandle<TRow>;
  cells: CellRenderers<TRow>;
  slots: TableSlots;
  labels: TableLabels;
  getRowHints?: (row: Row<TRow>) => RowHints | undefined;
  /** The key of the row open elsewhere on the screen (see `RootProps.activeRowKey`). */
  activeRowKey?: string;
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
