/**
 * What a table is given (`TableOptions`) and what it offers back (`TableHandle`). Types only:
 * the state itself is held by whatever draws the table. In React that is `useTable`.
 */
import type { Accessor } from './accessor';
import type { HeaderGroup, PinLayout } from './columns';
import type { Attributes, RowAttributeOptions, TableLayout, TableStatus } from './domContract';
import type { Row, RowGroup } from './rowModel';
import type { ColumnSchema, TableSchema } from './schema';
import type { SelectionSummary } from './selection';
import type { Comparator } from './sorting';
import type { TableState } from './state';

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
  /**
   * Whether the table has a scroll container of its own (`contained`, the default) or takes
   * part in the page's scroll (`page`). `DataTable` works it out when it is not given
   * (`resolveLayout`); with the parts, say which structure you built.
   */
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
 * What `useTable` returns: the table's state, what is worked out from it, and the actions that
 * change it. The parts read from it, and a screen can too.
 */
export type TableHandle<TRow = unknown> = {
  schema: TableSchema;
  /** The state as it stands: the parts the screen controls, and the rest, which the table keeps. */
  state: TableState;
  /** The status to show: the one given, or `empty` when none is given and there are no rows. */
  status: TableStatus;

  /** The rows to draw, in order, each with its values and whether it is selected or open. */
  rows: Row<TRow>[];
  /** The same rows in their groups, when the schema groups them. */
  groups: RowGroup<TRow>[] | undefined;
  /** The columns to draw, in order: hidden ones left out, pinned ones at their edge. */
  columns: ColumnSchema[];
  /** The titles above the column headers, when columns declare groups. */
  headerGroups: HeaderGroup[];
  /** Where each pinned column sticks, by column id. Empty in the `page` layout. */
  pinLayout: Map<string, PinLayout>;
  /** Whether none, some or all of the rows are selected. */
  selection: SelectionSummary;

  /** Sort by a column, or turn its sort round, as a click on its header does. */
  toggleSort: (columnId: string) => void;
  toggleRowSelected: (key: string, value?: boolean) => void;
  /** Select or deselect every row. Omit `value` to do whichever the header checkbox would. */
  toggleAllRowsSelected: (value?: boolean) => void;
  /** Open or close a row's drawer. A row that cannot expand stays closed. */
  toggleExpanded: (key: string, value?: boolean) => void;
  toggleGroupCollapsed: (groupKey: string, value?: boolean) => void;

  /** The attributes each part carries: the table's DOM contract. */
  rootAttributes: Attributes;
  getHeaderCellAttributes: (columnId: string) => Attributes;
  getCellAttributes: (columnId: string) => Attributes;
  getRowAttributes: (row: Row<TRow>, hints?: RowAttributeOptions) => Attributes;
};
