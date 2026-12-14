import type { TableSchema } from './schema';

export type ColumnSort = {
  id: string;
  desc: boolean;
};

/** Array-shaped so multi-column sort is additive later. v1 keeps at most one entry. */
export type SortingState = ColumnSort[];

/** Row key → selected. Absent keys are unselected. */
export type RowSelectionState = Record<string, boolean>;

/** Row key → drawer open. */
export type ExpandedState = Record<string, boolean>;

/** Column id → visible. Absent columns are visible; only `false` hides. */
export type ColumnVisibilityState = Record<string, boolean>;

export type ColumnPinningState = {
  start: string[];
  end: string[];
};

/** Group key → collapsed. */
export type CollapsedGroupsState = Record<string, boolean>;

export type TableState = {
  sorting: SortingState;
  rowSelection: RowSelectionState;
  expanded: ExpandedState;
  columnVisibility: ColumnVisibilityState;
  columnPinning: ColumnPinningState;
  collapsedGroups: CollapsedGroupsState;
};

export type TableStateKey = keyof TableState;

export const TABLE_STATE_KEYS: readonly TableStateKey[] = [
  'sorting',
  'rowSelection',
  'expanded',
  'columnVisibility',
  'columnPinning',
  'collapsedGroups',
];

/**
 * Initial state for a schema. Pinning is seeded from the columns' `pin` declarations so the
 * schema is the default and runtime state can move columns later.
 */
export const createInitialState = (
  schema: TableSchema,
  overrides: Partial<TableState> = {}
): TableState => {
  const start = schema.columns.filter((c) => c.pin === 'start').map((c) => c.id);
  const end = schema.columns.filter((c) => c.pin === 'end').map((c) => c.id);
  return {
    sorting: [],
    rowSelection: {},
    expanded: {},
    columnVisibility: {},
    columnPinning: { start, end },
    collapsedGroups: {},
    ...overrides,
  };
};

/** A new value, or a function from the previous value to the new one. */
export type Updater<T> = T | ((previous: T) => T);

export const resolveUpdater = <T>(updater: Updater<T>, previous: T): T =>
  typeof updater === 'function' ? (updater as (previous: T) => T)(previous) : updater;

/**
 * Open rows and collapsed groups are records of keys that are on: a key is in the record while
 * it is on, and is removed, not set to `false`, when it goes off. Returns the same record when
 * nothing changes.
 */
export const setFlag = (
  flags: Record<string, boolean>,
  key: string,
  on: boolean
): Record<string, boolean> => {
  if (on === (flags[key] === true)) return flags;
  if (on) return { ...flags, [key]: true };
  const { [key]: _removed, ...rest } = flags;
  return rest;
};

/** Column visibility records only the hidden columns. Returns the same record when nothing changes. */
export const setColumnVisible = (
  visibility: ColumnVisibilityState,
  columnId: string,
  visible: boolean
): ColumnVisibilityState => {
  if ((visibility[columnId] !== false) === visible) return visibility;
  if (!visible) return { ...visibility, [columnId]: false };
  const { [columnId]: _removed, ...rest } = visibility;
  return rest;
};

/** Move a column to the start or the end pins, or unpin it with `undefined`. */
export const pinColumnTo = (
  pinning: ColumnPinningState,
  columnId: string,
  side: 'start' | 'end' | undefined
): ColumnPinningState => {
  const start = pinning.start.filter((id) => id !== columnId);
  const end = pinning.end.filter((id) => id !== columnId);
  if (side === 'start') start.push(columnId);
  if (side === 'end') end.push(columnId);
  return { start, end };
};
