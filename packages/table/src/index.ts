// The table's logic (schema types, state, validation, formatters): plain TypeScript, also
// available on its own as `@future-standard-ui/table/core`.

// The standard cells, and the two every table has without registering anything.
export {
  type CellKit,
  type CreateTableCellsOptions,
  compositeCell,
  createTableCells,
  defaultCellRenderers,
  resolveCellRenderer,
  standardCells,
  type Tone,
  textCell,
} from './cells';
export {
  type CellRenderer,
  type CellRenderers,
  TableContext,
  type TableContextValue,
  type TableSlots,
  useTableContext,
} from './context';
export type { Row as TableRow } from './core';
export * from './core';
export { DataTable, type DataTableProps } from './DataTable';
// The parts are exposed through the `Table` namespace (`Table.Root`, `Table.Row`, …) so their
// names never collide with the row model's types.
export {
  type CellProps,
  type DrawerProps,
  type GroupRowProps,
  type HeaderCellProps,
  type RootProps,
  type RowProps,
  type StatusProps,
  Table,
} from './Table';
// The class names of the table's stylesheet, for a screen that composes its own parts.
export { default as tableClasses } from './Table.module.css';
export { useTable } from './useTable';
