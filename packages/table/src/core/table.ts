/**
 * What a table is given (`TableOptions`) and what it offers back (`TableInstance`). Types only:
 * the state itself is held by whatever draws the table. In React that is `useTable`.
 */
import type { Accessor } from './accessor';
import type { HeaderGroup, PinLayout } from './columns';
import type { Attributes, RowAttributeOptions, TableLayout, TableStatus } from './domContract';
import type { Row, RowModel } from './rowModel';
import type { ColumnSchema, PinSide, TableSchema } from './schema';
import type { SelectionSummary } from './selection';
import type { Comparator } from './sorting';
import type { ColumnSort, TableState, Updater } from './state';

type SliceChangeHandlers = {
  [K in keyof TableState as `on${Capitalize<K>}Change`]?: (value: TableState[K]) => void;
};

export type TableOptions<TRow = unknown> = SliceChangeHandlers & {
  schema: TableSchema;
  data: readonly TRow[];
  /**
   * Controlled state. Any slice present here is owned by the screen: the table reports changes
   * through `on<Slice>Change` and waits to be given the new value. Slices left `undefined` are
   * kept by the table itself.
   */
  state?: Partial<TableState>;
  /** Seeds for uncontrolled slices. */
  initialState?: Partial<TableState>;
  /** Fired with the full resolved state after any change, controlled or not. */
  onStateChange?: (state: TableState) => void;
  /** Async status of `data`, surfaced as `data-status` on the root. */
  status?: TableStatus;
  /** Scroll relationship, surfaced as `data-layout` on the root. Default `contained`. */
  layout?: TableLayout;
  /** Sort `data` in the table from `state.sorting`. Default `false` (the screen sorts). */
  clientSorting?: boolean;
  comparators?: Record<string, Comparator>;
  accessors?: Record<string, Accessor<TRow>>;
  /** Allow several sorted columns. Default `false`. */
  multiSort?: boolean;
  /** Third header click clears the sort. Default `false`. */
  allowSortClear?: boolean;
  /** Skip schema validation (e.g. already validated at build time). Default `false`. */
  skipValidation?: boolean;
};

/**
 * What a table offers to the parts that draw it and to the screen that owns it: its state, what
 * is worked out from it, and the actions that change it. `useTable` returns one.
 */
export type TableInstance<TRow = unknown> = {
  getSchema: () => TableSchema;

  /** The state as it stands: slices the screen controls, and the rest, which the table keeps. */
  getState: () => TableState;
  /** Change several slices at once. Each changed slice is reported like any other change. */
  setState: (updater: Updater<TableState>) => void;
  /** The status to show: the one given, or `empty` when there is none and there are no rows. */
  getStatus: () => TableStatus;

  getRowModel: () => RowModel<TRow>;
  getVisibleColumns: () => ColumnSchema[];
  getHeaderGroups: () => HeaderGroup[];
  getColumn: (columnId: string) => ColumnSchema | undefined;
  /** Sticky offsets for pinned columns (empty in `page` layout, where pinning is ignored). */
  getPinLayout: () => Map<string, PinLayout>;
  getColumnPinLayout: (columnId: string) => PinLayout | undefined;

  // Sorting
  getColumnSort: (columnId: string) => ColumnSort | undefined;
  toggleSort: (columnId: string) => void;
  setSorting: (updater: Updater<TableState['sorting']>) => void;

  // Selection
  toggleRowSelected: (key: string, value?: boolean) => void;
  /** Select/deselect every row in the current row model. Omit `value` to flip based on the summary. */
  toggleAllRowsSelected: (value?: boolean) => void;
  getSelectionSummary: () => SelectionSummary;
  getSelectedKeys: () => string[];

  // Expansion
  toggleExpanded: (key: string, value?: boolean) => void;

  // Columns
  setColumnVisibility: (columnId: string, visible: boolean) => void;
  pinColumn: (columnId: string, side: PinSide | undefined) => void;

  // Grouping
  toggleGroupCollapsed: (groupKey: string, value?: boolean) => void;

  // DOM contract
  getRootAttributes: () => Attributes;
  getHeaderCellAttributes: (columnId: string) => Attributes;
  getCellAttributes: (columnId: string) => Attributes;
  getRowAttributes: (row: Row<TRow>, options?: RowAttributeOptions) => Attributes;
};
