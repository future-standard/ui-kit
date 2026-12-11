// Schema

// Descriptions: the kit's generic format, re-exported so a table needs one import.
export type {
  FlatChild,
  ViewAttributes,
  ViewChild,
  ViewElement,
  ViewEvent,
  ViewForeign,
  ViewHandler,
  ViewHandlers,
  ViewProps,
  ViewStyle,
} from '@future-standard-ui/view';
export {
  flattenChildren,
  foreign,
  h,
  isViewElement,
  isViewForeign,
  toViewChild,
} from '@future-standard-ui/view';
export type { Accessor } from './accessor';
// Accessors
export { createAccessor, getRowKey, resolvePath } from './accessor';
export type { HeaderGroup, PinLayout } from './columns';
// Columns
export {
  getColumnById,
  getColumnPin,
  getHeaderGroups,
  getPinLayout,
  getPinStyle,
  getUtilityColumnCount,
  getVisibleColumns,
  hasHeaderGroups,
  PIN_OFFSET_VAR,
  UTILITY_WIDTH_VAR,
} from './columns';
export type { Condition } from './conditions';
// Conditions
export { evaluateCondition } from './conditions';
export type {
  CellActionEvent,
  RowHints,
  TableLabels,
  TableViewOptions,
  ViewCell,
  ViewCellContext,
  ViewCells,
} from './describe';
// Descriptions of the table and its parts
export {
  compositeViewCell,
  defaultLabels,
  defaultViewCells,
  describeBody,
  describeCell,
  describeDrawer,
  describeElement,
  describeExpandToggle,
  describeGroupRow,
  describeHead,
  describeHeaderCell,
  describeRoot,
  describeRow,
  describeScroll,
  describeStatusRow,
  describeTable,
  textViewCell,
} from './describe';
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
} from './domContract';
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
  SelectionMode,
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
  DENSITIES,
  EMPHASES,
  PIN_SIDES,
  resolveFeatures,
  SELECTION_MODES,
} from './schema';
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
} from './state';
// State
export { createInitialState, TABLE_STATE_KEYS } from './state';
// Status
export { getEffectiveStatus } from './status';
export type { Listener, Store, Updater } from './store';
// Store
export { createStore, resolveUpdater } from './store';
// Styles
export { tableClasses } from './styles';
export type { TableInstance, TableOptions } from './table';
// Table instance
export { createTable } from './table';
export type { SchemaIssue } from './validate';
// Validation
export { assertSchema, SchemaError, validateSchema } from './validate';
