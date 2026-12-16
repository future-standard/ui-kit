/**
 * The table's rules and calculations, in plain TypeScript: the schema, the shape of its state and
 * how it changes, sorting, selection, the row model, the DOM contract, validation, and the
 * formatters the cells use. It holds no state: `useTable` does that. Nothing in this folder imports React or CSS, so it
 * runs anywhere (a server validating a schema, a script, a kit with no framework) and is the part
 * of the table that is shared, unchanged, with the vanilla kit.
 *
 * On its own: `@future-standard-ui/table/core`.
 */

export type { Accessor } from './accessor';
// Accessors
export { createAccessor, getRowKey, resolvePath } from './accessor';
export type { HeaderGroup, PinLayout } from './columns';
// Columns
export {
  getColumnById,
  getColumnPin,
  getColumnsWithoutDivider,
  getHeaderGroups,
  getPinLayout,
  getPinStyle,
  getUtilityColumnCount,
  getVisibleColumns,
  hasHeaderGroups,
  PICTURE_CELL_TYPES,
  PIN_OFFSET_VAR,
  UTILITY_WIDTH_VAR,
} from './columns';
export type { Condition } from './conditions';
// Conditions
export { evaluateCondition } from './conditions';
export type {
  Attributes,
  Part,
  RootAttributeOptions,
  RowAttributeOptions,
  TableLayout,
  TableStatus,
} from './domContract';
// DOM contract
export {
  compactAttributes,
  getBodyAttributes,
  getCellAttributes,
  getElementAttributes,
  getHeadAttributes,
  getHeaderCellAttributes,
  getRootAttributes,
  getRowAttributes,
  PARTS,
  resolveLayout,
} from './domContract';
export type { NumberFormatOptions, TimestampFormatOptions } from './format';
// Formatting and parsing the cells share
export {
  fillTemplate,
  formatBytes,
  formatDate,
  formatDuration,
  formatNumber,
  formatRelative,
  formatTime,
  isEmpty,
  parseAspectRatio,
  thumbnailSize,
  toDate,
} from './format';
export type { Cell, Row, RowGroup, RowModel, RowModelOptions } from './rowModel';
// Row model
export { buildAccessors, buildRowModel, groupAdjacentRows } from './rowModel';
export type {
  Align,
  Appearance,
  Breakpoint,
  CellSchema,
  ColumnSchema,
  Density,
  Emphasis,
  ExpandableSchema,
  GroupingSchema,
  PinSide,
  StackedSchema,
  TableFeatures,
  TableSchema,
} from './schema';
export {
  ALIGNMENTS,
  APPEARANCES,
  BREAKPOINTS,
  canRowExpand,
  DEFAULT_CELL,
  DEFAULT_FEATURES,
  DEFAULT_STACKED,
  DENSITIES,
  EMPHASES,
  PIN_SIDES,
  resolveFeatures,
  resolveStacked,
} from './schema';
export type { CellActionEvent, CellContext, RowHints, TableLabels } from './screen';
// What a screen supplies and receives
export { defaultLabels } from './screen';
export type { SelectionSummary } from './selection';
// Selection
export {
  getSelectedKeys,
  getSelectionSummary,
  setSelectionForKeys,
  toggleRowSelection,
} from './selection';
export type { Comparator, ToggleSortOptions } from './sorting';
// Sorting
export {
  defaultComparator,
  getColumnSort,
  isEmptyValue,
  sortRows,
  toggleColumnSort,
} from './sorting';
export type {
  CollapsedGroupsState,
  ColumnPinningState,
  ColumnSort,
  ColumnVisibilityState,
  ExpandedState,
  RowSelectionState,
  SortingState,
  TableState,
  TableStateKey,
  Updater,
} from './state';
// State: its shape, and the small rules for how it changes
export {
  createInitialState,
  resolveUpdater,
  setFlag,
} from './state';
// Status
export { getEffectiveStatus } from './status';
// What a table is given, and what its handle offers
export type { TableHandle, TableOptions } from './table';
export type { SchemaIssue } from './validate';
// Validation
export { assertSchema, SchemaError, validateSchema } from './validate';
