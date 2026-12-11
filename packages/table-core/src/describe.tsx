/** @jsxImportSource @future-standard-ui/view */
/**
 * The table as a description: every part, with its attributes, state and handlers, as plain data.
 *
 * The JSX in this file is not React. It compiles to plain objects (`@future-standard-ui/view`); a
 * renderer draws them later and adds nothing of its own. All structure, all wiring (which click
 * does what) and all derived layout (pin offsets, column spans, which group header may hide) live
 * here, once.
 *
 * `describeTable` returns the whole table. Every part has its own function too, so a renderer can
 * offer composable pieces (React's `Table.Row`, `Table.HeaderCell`, …) built from the same
 * descriptions. A part function that takes `children` draws its usual content when none is given.
 */

import type { ViewAttributes, ViewChild, ViewElement } from '@future-standard-ui/view';
import { resolvePath } from './accessor';
import {
  getPinStyle,
  getUtilityColumnCount,
  hasHeaderGroups,
  PIN_OFFSET_VAR,
  UTILITY_WIDTH_VAR,
} from './columns';
import {
  getBodyAttributes,
  getElementAttributes,
  getHeadAttributes,
  PARTS,
  type RowAttributeOptions,
  type TableStatus,
} from './domContract';
import type { Row, RowGroup } from './rowModel';
import { type ColumnSchema, resolveFeatures } from './schema';
import { getEffectiveStatus } from './status';
import { tableClasses as c } from './styles';
import type { TableInstance } from './table';

// ---------------------------------------------------------------------------
// Cells
// ---------------------------------------------------------------------------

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
export type ViewCellContext<TRow = unknown> = {
  value: unknown;
  row: Row<TRow>;
  column: ColumnSchema;
  table: TableInstance<TRow>;
  /** `column.cell.options` from the schema, or `{}`. */
  options: Record<string, unknown>;
  /** Report an action to the screen's `onCellAction`. No-op when none is registered. */
  emit: (action: string, detail?: unknown) => void;
};

/** A cell: a function from what it can see to a description of its content. */
export type ViewCell<TRow = unknown> = (context: ViewCellContext<TRow>) => ViewChild;

/** Cell type name → cell. Looked up by `column.cell.type`. */
export type ViewCells<TRow = unknown> = Record<string, ViewCell<TRow>>;

/** Default cell: the value as text, empty for `null` / `undefined`. */
export const textViewCell: ViewCell = ({ value }) =>
  value === null || value === undefined ? '' : String(value);

type CompositePart = { accessor: string; label?: string; unit?: string };

/**
 * Several values from the row in one cell: the "combined column on small screens" case.
 * Schema: `cell: { type: 'composite', options: { parts: [{ accessor, label?, unit? }], separator? } }`.
 */
export const compositeViewCell: ViewCell = ({ row, options }) => {
  const parts = Array.isArray(options.parts) ? (options.parts as CompositePart[]) : [];
  const separator = typeof options.separator === 'string' ? options.separator : undefined;
  return (
    <span class={c.composite}>
      {parts.map((part, index) => {
        const value = resolvePath(row.original, part.accessor);
        return [
          index > 0 && separator !== undefined && (
            <span
              key={`separator:${part.accessor}`}
              class={c.compositeSeparator}
              aria-hidden='true'
            >
              {separator}
            </span>
          ),
          <span key={part.accessor} class={c.compositePart}>
            {part.label !== undefined && <span class={c.compositeLabel}>{part.label}</span>}
            {value === null || value === undefined ? '—' : String(value)}
            {part.unit !== undefined && <span class={c.unit}>{part.unit}</span>}
          </span>,
        ];
      })}
    </span>
  );
};

/** Cells every table has without registering anything. */
export const defaultViewCells: ViewCells = {
  text: textViewCell,
  composite: compositeViewCell,
};

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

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

/** What a screen supplies beyond the schema, the data and the state. Shared by every renderer. */
export type TableViewOptions<TRow = unknown> = {
  /** Cell type name → cell. Merged over the built-in `text` and `composite`. */
  cells?: ViewCells<TRow>;
  /** Content for the non-idle states. */
  slots?: { loading?: ViewChild; empty?: ViewChild; error?: ViewChild };
  labels?: Partial<TableLabels>;
  getRowHints?: (row: Row<TRow>) => RowHints | undefined;
  /** Content for an expanded row's drawer. Required for `features.expandable` to show anything. */
  renderDrawer?: (row: Row<TRow>) => ViewChild;
  /** Custom group header content. Defaults to the group value as text. */
  renderGroupHeader?: (group: RowGroup<TRow>) => ViewChild;
  /** Receives actions emitted by cells. */
  onCellAction?: (event: CellActionEvent<TRow>) => void;
  /** Cap the table's height so its own scroll container scrolls and a sticky header sticks to it. */
  maxHeight?: string;
  /** Where a sticky header rests under a fixed app bar. Only meaningful with `layout: 'page'`. */
  stickyTop?: string;
};

type Resolved<TRow> = Omit<TableViewOptions<TRow>, 'cells' | 'labels' | 'slots'> & {
  cells: ViewCells<TRow>;
  labels: TableLabels;
  slots: NonNullable<TableViewOptions<TRow>['slots']>;
};

const resolve = <TRow,>(options: TableViewOptions<TRow>): Resolved<TRow> => ({
  ...options,
  cells: { ...(defaultViewCells as ViewCells<TRow>), ...options.cells },
  labels: { ...defaultLabels, ...options.labels },
  slots: options.slots ?? {},
});

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

const STROKE = {
  width: '12',
  height: '12',
  viewBox: '0 0 12 12',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.5',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  focusable: 'false',
};

const Chevron = ({ class: className }: { class?: string }) => (
  <svg class={className} aria-hidden='true' {...STROKE}>
    <path d='M4 2l4 4-4 4' />
  </svg>
);

/** Two stacked chevrons; the active one is emphasised through `[data-sort]` on the header cell. */
const SortIcon = () => (
  <svg class={c.sortIcon} aria-hidden='true' {...STROKE}>
    <path class={c.sortIconUp} d='M3 5l3-3 3 3' />
    <path class={c.sortIconDown} d='M3 7l3 3 3-3' />
  </svg>
);

/**
 * Utility (select / expand) cells stick to the start edge like pinned columns; their offset is a
 * multiple of the utility width the stylesheet owns.
 */
const utility = (
  kind: 'select' | 'expand' | 'group',
  index: number,
  className: string,
  attributes: ViewAttributes = {}
) => ({
  key: `utility:${kind}`,
  class: className,
  'data-utility': kind,
  ...attributes,
  style: {
    [PIN_OFFSET_VAR]: index === 0 ? '0px' : `calc(var(${UTILITY_WIDTH_VAR}) * ${index})`,
  },
});

/** Columns plus the leading utility columns: what a full-width cell has to span. */
const fullSpan = <TRow,>(table: TableInstance<TRow>): string =>
  String(table.getVisibleColumns().length + getUtilityColumnCount(table.getSchema()));

/**
 * Breakpoint visibility a group header cell can safely carry: only when every column in the group
 * agrees. A merged `colspan` cannot respond to container queries, so a group mixing visibilities
 * keeps its full span at every width.
 */
const sharedVisibility = (columns: Array<ColumnSchema | undefined>) => {
  const first = columns[0];
  const same = (key: 'visibleFrom' | 'visibleUntil') =>
    columns.every((column) => column?.[key] === first?.[key]) ? first?.[key] : undefined;
  return { visibleFrom: same('visibleFrom'), visibleUntil: same('visibleUntil') };
};

// ---------------------------------------------------------------------------
// Head
// ---------------------------------------------------------------------------

/** A column's header cell. `content` replaces the header text (a renderer's custom children). */
export const describeHeaderCell = <TRow,>(
  table: TableInstance<TRow>,
  column: ColumnSchema,
  content: ViewChild = column.header
): ViewElement => {
  const pin = table.getColumnPinLayout(column.id);
  const label = <span class={c.headerText}>{content}</span>;
  return (
    <th
      key={column.id}
      scope='col'
      {...table.getHeaderCellAttributes(column.id)}
      class={c.headerCell}
      style={{
        width: column.width,
        // A declared width is a floor: the table grows past its container and scrolls rather than
        // squeezing columns. Pinned columns are locked exactly, since neighbours' offsets depend
        // on them.
        'min-width': column.minWidth ?? column.width,
        'max-width': column.maxWidth ?? (pin ? column.width : undefined),
        ...getPinStyle(pin),
      }}
    >
      {column.sortable ? (
        <button
          type='button'
          data-ui={PARTS.sortButton}
          class={c.sortButton}
          onClick={() => table.toggleSort(column.id)}
        >
          {label}
          <SortIcon />
        </button>
      ) : (
        label
      )}
    </th>
  );
};

const SelectAll = <TRow,>({
  table,
  labels,
}: {
  table: TableInstance<TRow>;
  labels: TableLabels;
}) => {
  const summary = table.getSelectionSummary();
  return (
    <input
      type='checkbox'
      data-ui={PARTS.selectAll}
      class={c.checkbox}
      aria-label={labels.selectAll}
      checked={summary === 'all'}
      indeterminate={summary === 'some'}
      disabled={table.getRowModel().rows.length === 0}
      onChange={({ checked }) => table.toggleAllRowsSelected(checked)}
    />
  );
};

/** The header: the group row when columns declare groups, then the column headers. */
export const describeHead = <TRow,>(
  table: TableInstance<TRow>,
  options: TableViewOptions<TRow> = {},
  children?: ViewChild
): ViewElement => {
  const { labels } = resolve(options);
  const columns = table.getVisibleColumns();
  const features = resolveFeatures(table.getSchema());
  const utilityCount = getUtilityColumnCount(table.getSchema());
  const selectable = features.selection !== 'none';

  const rows = () => [
    hasHeaderGroups(columns) && (
      <tr key='groups' data-ui={PARTS.groupHeaderRow} class={c.groupHeaderRow}>
        {utilityCount > 0 && (
          <th {...utility('group', 0, c.utilityHeader, { colspan: String(utilityCount) })} />
        )}
        {table.getHeaderGroups().map((group) => {
          const visibility = sharedVisibility(
            group.columnIds.map((id) => columns.find((column) => column.id === id))
          );
          return (
            <th
              key={group.columnIds.join('|')}
              data-ui={PARTS.groupHeaderCell}
              data-empty={group.title === undefined ? 'true' : undefined}
              data-visible-from={visibility.visibleFrom}
              data-visible-until={visibility.visibleUntil}
              colspan={String(group.span)}
              scope='colgroup'
              class={c.groupHeaderCell}
            >
              {group.title}
            </th>
          );
        })}
      </tr>
    ),
    <tr key='columns' data-ui={PARTS.headerRow} class={c.headerRow}>
      {selectable && (
        <th {...utility('select', 0, c.utilityHeader, { scope: 'col' })}>
          {features.selection === 'multiple' && <SelectAll table={table} labels={labels} />}
        </th>
      )}
      {features.expandable && (
        <th {...utility('expand', selectable ? 1 : 0, c.utilityHeader, { scope: 'col' })}>
          <span class={c.srOnly}>{labels.expandColumn}</span>
        </th>
      )}
      {columns.map((column) => describeHeaderCell(table, column))}
    </tr>,
  ];

  return (
    <thead {...getHeadAttributes()} class={c.head}>
      {children === undefined ? rows() : children}
    </thead>
  );
};

// ---------------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------------

/** One body cell. `content` replaces what the column's cell type would draw. */
export const describeCell = <TRow,>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  column: ColumnSchema,
  options: TableViewOptions<TRow> = {},
  content?: ViewChild
): ViewElement => {
  const { cells, onCellAction } = resolve(options);
  const draw = cells[column.cell?.type ?? 'text'] ?? cells.text ?? (textViewCell as ViewCell<TRow>);
  return (
    <td
      key={column.id}
      {...table.getCellAttributes(column.id)}
      class={c.cell}
      style={getPinStyle(table.getColumnPinLayout(column.id))}
    >
      <span class={c.cellContent}>
        {content !== undefined
          ? content
          : draw({
              value: row.getValue(column.id),
              row,
              column,
              table,
              options: column.cell?.options ?? {},
              emit: (action, detail) => onCellAction?.({ action, row, column, detail }),
            })}
      </span>
    </td>
  );
};

/**
 * The button that opens and closes a row's drawer. Every row gets one when the table is
 * expandable, so the column stays aligned; on a row that cannot expand it is disabled, which the
 * stylesheet draws ghosted.
 */
export const describeExpandToggle = <TRow,>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  labels: Partial<TableLabels> = {}
): ViewElement => {
  const names = { ...defaultLabels, ...labels };
  return (
    <button
      type='button'
      data-ui={PARTS.expandToggle}
      class={c.expandToggle}
      aria-expanded={String(row.isExpanded)}
      aria-label={row.isExpanded ? names.collapseRow : names.expandRow}
      disabled={!row.canExpand}
      onClick={() => table.toggleExpanded(row.key)}
    >
      <Chevron />
    </button>
  );
};

/** A data row: the select and expand cells when the table has them, then one cell per column. */
export const describeRow = <TRow,>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  options: TableViewOptions<TRow> = {},
  children?: ViewChild
): ViewElement => {
  const { labels, getRowHints } = resolve(options);
  const features = resolveFeatures(table.getSchema());
  const selectable = features.selection !== 'none';

  const cells = () => [
    selectable && (
      <td {...utility('select', 0, c.utilityCell)}>
        <input
          type={features.selection === 'single' ? 'radio' : 'checkbox'}
          data-ui={PARTS.selectRow}
          class={c.checkbox}
          aria-label={labels.selectRow(row as Row<never>)}
          checked={row.isSelected}
          onChange={({ checked }) => table.toggleRowSelected(row.key, checked)}
        />
      </td>
    ),
    features.expandable && (
      <td {...utility('expand', selectable ? 1 : 0, c.utilityCell)}>
        {describeExpandToggle(table, row, labels)}
      </td>
    ),
    table.getVisibleColumns().map((column) => describeCell(table, row, column, options)),
  ];

  return (
    <tr key={`row:${row.key}`} {...table.getRowAttributes(row, getRowHints?.(row))} class={c.row}>
      {children === undefined ? cells() : children}
    </tr>
  );
};

/** The full-width row under an expanded row. */
export const describeDrawer = <TRow,>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  content: ViewChild
): ViewElement => (
  <tr key={`drawer:${row.key}`} data-ui={PARTS.drawer} data-key={row.key} class={c.drawer}>
    <td colspan={fullSpan(table)} class={c.drawerCell}>
      {/* The wrapper keeps the content in view when the table scrolls sideways. */}
      <div class={c.drawerContent}>{content}</div>
    </td>
  </tr>
);

/** The row that heads a group. `content` replaces the group's label. */
export const describeGroupRow = <TRow,>(
  table: TableInstance<TRow>,
  group: RowGroup<TRow>,
  options: TableViewOptions<TRow> = {},
  content?: ViewChild
): ViewElement => {
  const collapsible = table.getSchema().features?.grouping?.collapsible ?? false;
  const label = <span>{content ?? options.renderGroupHeader?.(group) ?? String(group.value)}</span>;
  const count = <span class={c.groupCount}>{group.rows.length}</span>;
  return (
    <tr
      key={`group:${group.key}`}
      data-ui={PARTS.groupRow}
      data-group={group.key}
      data-collapsed={group.isCollapsed ? 'true' : undefined}
      class={c.groupRow}
    >
      <td colspan={fullSpan(table)} class={c.groupCell}>
        {collapsible ? (
          <button
            type='button'
            class={c.groupToggle}
            aria-expanded={String(!group.isCollapsed)}
            onClick={() => table.toggleGroupCollapsed(group.key)}
          >
            <Chevron class={c.groupChevron} />
            {label}
            {count}
          </button>
        ) : (
          <span class={c.groupToggle}>
            {label}
            {count}
          </span>
        )}
      </td>
    </tr>
  );
};

/** The row shown in place of data while loading, empty or failed. */
export const describeStatusRow = <TRow,>(
  table: TableInstance<TRow>,
  status: TableStatus,
  content: ViewChild
): ViewElement => (
  <tr key={`status:${status}`} data-ui={PARTS.status} data-status={status} class={c.statusRow}>
    <td colspan={fullSpan(table)} class={c.statusCell}>
      <div class={c.statusContent}>{content}</div>
    </td>
  </tr>
);

/** The body: a status row, or the rows (under their group rows when grouped) with open drawers. */
export const describeBody = <TRow,>(
  table: TableInstance<TRow>,
  options: TableViewOptions<TRow> = {},
  children?: ViewChild
): ViewElement => {
  const { slots, renderDrawer } = resolve(options);
  const status = getEffectiveStatus(table);

  const withDrawer = (row: Row<TRow>): ViewChild => [
    describeRow(table, row, options),
    row.isExpanded && renderDrawer && describeDrawer(table, row, renderDrawer(row)),
  ];

  const rows = (): ViewChild => {
    const model = table.getRowModel();
    if (status === 'error' || (status !== 'idle' && model.rows.length === 0)) {
      return describeStatusRow(table, status, slots[status as keyof typeof slots]);
    }
    if (model.groups) {
      return model.groups.map((group) => [
        describeGroupRow(table, group, options),
        !group.isCollapsed && group.rows.map(withDrawer),
      ]);
    }
    return model.rows.map(withDrawer);
  };

  return (
    <tbody {...getBodyAttributes({ busy: status === 'loading' })} class={c.body}>
      {children === undefined ? rows() : children}
    </tbody>
  );
};

// ---------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------

/** The `<table>` element. */
export const describeElement = (children: ViewChild): ViewElement => (
  <table {...getElementAttributes()} class={c.table}>
    {children}
  </table>
);

/** The wrapper that scrolls the table sideways (and vertically, when it has a maximum height). */
export const describeScroll = (children: ViewChild): ViewElement => (
  <div data-ui={PARTS.scroll} class={c.scroll}>
    {children}
  </div>
);

/** The root: the table's attributes and sizing, its content, and the loading overlay. */
export const describeRoot = <TRow,>(
  table: TableInstance<TRow>,
  options: TableViewOptions<TRow>,
  children: ViewChild
): ViewElement => {
  const { slots } = resolve(options);
  const status = getEffectiveStatus(table);
  const showOverlay = status === 'loading' && table.getRowModel().rows.length > 0;
  return (
    <div
      {...table.getRootAttributes()}
      data-status={status}
      class={c.root}
      style={{ '--_max-height': options.maxHeight, '--_sticky-top': options.stickyTop }}
    >
      {children}
      {showOverlay && (
        <div key='overlay' data-ui={PARTS.status} data-status='loading' class={c.statusOverlay}>
          {slots.loading}
        </div>
      )}
    </div>
  );
};

/** The whole table, ready to draw. */
export const describeTable = <TRow,>(
  table: TableInstance<TRow>,
  options: TableViewOptions<TRow> = {}
): ViewElement => {
  const element = describeElement([describeHead(table, options), describeBody(table, options)]);
  // `page` layout drops the scroll wrapper so a sticky header can stick to the page.
  return describeRoot(
    table,
    options,
    table.getOptions().layout === 'page' ? element : describeScroll(element)
  );
};
