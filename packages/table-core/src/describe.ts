/**
 * The table as a description: every part, with its attributes, state and handlers, as plain data.
 *
 * A renderer draws what these functions return and adds nothing of its own. All structure, all
 * wiring (which click does what) and all derived layout (pin offsets, column spans, which group
 * header may hide) live here, once.
 *
 * `describeTable` returns the whole table. The part functions are exported too so a renderer can
 * offer composable pieces (React's `Table.Row`, `Table.HeaderCell`, …) built from the same
 * descriptions.
 */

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
import { h, type ViewAttributes, type ViewChild, type ViewElement } from './view';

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
  return h(
    'span',
    { attrs: { class: c.composite } },
    parts.map((part, index) => {
      const value = resolvePath(row.original, part.accessor);
      return [
        index > 0 &&
          separator !== undefined &&
          h(
            'span',
            {
              key: `separator:${part.accessor}`,
              attrs: { class: c.compositeSeparator, 'aria-hidden': 'true' },
            },
            separator
          ),
        h(
          'span',
          { key: part.accessor, attrs: { class: c.compositePart } },
          part.label !== undefined && h('span', { attrs: { class: c.compositeLabel } }, part.label),
          value === null || value === undefined ? '—' : String(value),
          part.unit !== undefined && h('span', { attrs: { class: c.unit } }, part.unit)
        ),
      ];
    })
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

function resolve<TRow>(options: TableViewOptions<TRow>): Resolved<TRow> {
  return {
    ...options,
    cells: { ...(defaultViewCells as ViewCells<TRow>), ...options.cells },
    labels: { ...defaultLabels, ...options.labels },
    slots: options.slots ?? {},
  };
}

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

const SVG_STROKE = {
  width: '12',
  height: '12',
  viewBox: '0 0 12 12',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.5',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
  focusable: 'false',
};

const chevron = (className?: string): ViewElement =>
  h(
    'svg',
    { attrs: { class: className, ...SVG_STROKE } },
    h('path', { attrs: { d: 'M4 2l4 4-4 4' } })
  );

/** Two stacked chevrons; the active one is emphasised through `[data-sort]` on the header cell. */
const sortIcon = (): ViewElement =>
  h(
    'svg',
    { attrs: { class: c.sortIcon, ...SVG_STROKE } },
    h('path', { attrs: { class: c.sortIconUp, d: 'M3 5l3-3 3 3' } }),
    h('path', { attrs: { class: c.sortIconDown, d: 'M3 7l3 3 3-3' } })
  );

/**
 * Utility (select / expand) cells stick to the start edge like pinned columns; their offset is a
 * multiple of the utility width the stylesheet owns.
 */
const utility = (
  kind: 'select' | 'expand' | 'group',
  index: number,
  className: string,
  attrs: ViewAttributes = {}
) => ({
  key: `utility:${kind}`,
  attrs: { class: className, 'data-utility': kind, ...attrs },
  style: {
    [PIN_OFFSET_VAR]: index === 0 ? '0px' : `calc(var(${UTILITY_WIDTH_VAR}) * ${index})`,
  },
});

/** Columns plus the leading utility columns: what a full-width cell has to span. */
const fullSpan = <TRow>(table: TableInstance<TRow>): string =>
  String(table.getVisibleColumns().length + getUtilityColumnCount(table.getSchema()));

/**
 * Breakpoint visibility a group header cell can safely carry: only when every column in the group
 * agrees. A merged `colspan` cannot respond to container queries, so a group mixing visibilities
 * keeps its full span at every width.
 */
function sharedVisibility(columns: Array<ColumnSchema | undefined>) {
  const first = columns[0];
  const same = (key: 'visibleFrom' | 'visibleUntil') =>
    columns.every((column) => column?.[key] === first?.[key]) ? first?.[key] : undefined;
  return { visibleFrom: same('visibleFrom'), visibleUntil: same('visibleUntil') };
}

// ---------------------------------------------------------------------------
// Head
// ---------------------------------------------------------------------------

/** A column's header cell. `content` replaces the header text (a renderer's custom children). */
export function describeHeaderCell<TRow>(
  table: TableInstance<TRow>,
  column: ColumnSchema,
  content: ViewChild = column.header
): ViewElement {
  const pin = table.getColumnPinLayout(column.id);
  const label = h('span', { attrs: { class: c.headerText } }, content);
  return h(
    'th',
    {
      key: column.id,
      attrs: { scope: 'col', ...table.getHeaderCellAttributes(column.id), class: c.headerCell },
      style: {
        width: column.width,
        // A declared width is a floor: the table grows past its container and scrolls rather than
        // squeezing columns. Pinned columns are locked exactly, since neighbours' offsets depend
        // on them.
        'min-width': column.minWidth ?? column.width,
        'max-width': column.maxWidth ?? (pin ? column.width : undefined),
        ...getPinStyle(pin),
      },
    },
    column.sortable
      ? h(
          'button',
          {
            attrs: { type: 'button', 'data-ui': PARTS.sortButton, class: c.sortButton },
            on: { click: () => table.toggleSort(column.id) },
          },
          label,
          sortIcon()
        )
      : label
  );
}

function describeSelectAll<TRow>(table: TableInstance<TRow>, labels: TableLabels): ViewElement {
  const summary = table.getSelectionSummary();
  return h('input', {
    attrs: {
      type: 'checkbox',
      'data-ui': PARTS.selectAll,
      class: c.checkbox,
      'aria-label': labels.selectAll,
    },
    props: {
      checked: summary === 'all',
      indeterminate: summary === 'some',
      disabled: table.getRowModel().rows.length === 0,
    },
    on: { change: ({ checked }) => table.toggleAllRowsSelected(checked) },
  });
}

export function describeHead<TRow>(
  table: TableInstance<TRow>,
  options: TableViewOptions<TRow> = {}
): ViewElement {
  const { labels } = resolve(options);
  const columns = table.getVisibleColumns();
  const features = resolveFeatures(table.getSchema());
  const utilityCount = getUtilityColumnCount(table.getSchema());
  const selectable = features.selection !== 'none';

  const groupRow =
    hasHeaderGroups(columns) &&
    h(
      'tr',
      { key: 'groups', attrs: { 'data-ui': PARTS.groupHeaderRow, class: c.groupHeaderRow } },
      utilityCount > 0 &&
        h('th', utility('group', 0, c.utilityHeader, { colspan: String(utilityCount) })),
      table.getHeaderGroups().map((group) => {
        const visibility = sharedVisibility(
          group.columnIds.map((id) => columns.find((column) => column.id === id))
        );
        return h(
          'th',
          {
            key: group.columnIds.join('|'),
            attrs: {
              'data-ui': PARTS.groupHeaderCell,
              'data-empty': group.title === undefined ? 'true' : undefined,
              'data-visible-from': visibility.visibleFrom,
              'data-visible-until': visibility.visibleUntil,
              colspan: String(group.span),
              scope: 'colgroup',
              class: c.groupHeaderCell,
            },
          },
          group.title
        );
      })
    );

  const selectHeader =
    selectable &&
    h(
      'th',
      utility('select', 0, c.utilityHeader, { scope: 'col' }),
      features.selection === 'multiple' && describeSelectAll(table, labels)
    );

  const expandHeader =
    features.expandable &&
    h(
      'th',
      utility('expand', selectable ? 1 : 0, c.utilityHeader, { scope: 'col' }),
      h('span', { attrs: { class: c.srOnly } }, labels.expandColumn)
    );

  return h(
    'thead',
    { attrs: { ...getHeadAttributes(), class: c.head } },
    groupRow,
    h(
      'tr',
      { key: 'columns', attrs: { 'data-ui': PARTS.headerRow, class: c.headerRow } },
      selectHeader,
      expandHeader,
      columns.map((column) => describeHeaderCell(table, column))
    )
  );
}

// ---------------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------------

/** One body cell. `content` replaces what the column's cell type would draw. */
export function describeCell<TRow>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  column: ColumnSchema,
  options: TableViewOptions<TRow> = {},
  content?: ViewChild
): ViewElement {
  const { cells, onCellAction } = resolve(options);
  const draw = cells[column.cell?.type ?? 'text'] ?? cells.text ?? (textViewCell as ViewCell<TRow>);
  return h(
    'td',
    {
      key: column.id,
      attrs: { ...table.getCellAttributes(column.id), class: c.cell },
      style: getPinStyle(table.getColumnPinLayout(column.id)),
    },
    h(
      'span',
      { attrs: { class: c.cellContent } },
      content !== undefined
        ? content
        : draw({
            value: row.getValue(column.id),
            row,
            column,
            table,
            options: column.cell?.options ?? {},
            emit: (action, detail) => onCellAction?.({ action, row, column, detail }),
          })
    )
  );
}

/**
 * The button that opens and closes a row's drawer. Every row gets one when the table is
 * expandable, so the column stays aligned; on a row that cannot expand it is disabled, which the
 * stylesheet draws ghosted.
 */
export function describeExpandToggle<TRow>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  labels: Partial<TableLabels> = {}
): ViewElement {
  const names = { ...defaultLabels, ...labels };
  return h(
    'button',
    {
      attrs: {
        type: 'button',
        'data-ui': PARTS.expandToggle,
        class: c.expandToggle,
        'aria-expanded': String(row.isExpanded),
        'aria-label': row.isExpanded ? names.collapseRow : names.expandRow,
      },
      props: { disabled: !row.canExpand },
      on: { click: () => table.toggleExpanded(row.key) },
    },
    chevron()
  );
}

export function describeRow<TRow>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  options: TableViewOptions<TRow> = {}
): ViewElement {
  const { labels, getRowHints } = resolve(options);
  const features = resolveFeatures(table.getSchema());
  const selectable = features.selection !== 'none';

  const selectCell =
    selectable &&
    h(
      'td',
      utility('select', 0, c.utilityCell),
      h('input', {
        attrs: {
          type: features.selection === 'single' ? 'radio' : 'checkbox',
          'data-ui': PARTS.selectRow,
          class: c.checkbox,
          'aria-label': labels.selectRow(row as Row<never>),
        },
        props: { checked: row.isSelected },
        on: { change: ({ checked }) => table.toggleRowSelected(row.key, checked) },
      })
    );

  const expandCell =
    features.expandable &&
    h(
      'td',
      utility('expand', selectable ? 1 : 0, c.utilityCell),
      describeExpandToggle(table, row, labels)
    );

  return h(
    'tr',
    {
      key: `row:${row.key}`,
      attrs: { ...table.getRowAttributes(row, getRowHints?.(row)), class: c.row },
    },
    selectCell,
    expandCell,
    table.getVisibleColumns().map((column) => describeCell(table, row, column, options))
  );
}

/** The full-width row under an expanded row. */
export function describeDrawer<TRow>(
  table: TableInstance<TRow>,
  row: Row<TRow>,
  content: ViewChild
): ViewElement {
  return h(
    'tr',
    {
      key: `drawer:${row.key}`,
      attrs: { 'data-ui': PARTS.drawer, 'data-key': row.key, class: c.drawer },
    },
    h(
      'td',
      { attrs: { colspan: fullSpan(table), class: c.drawerCell } },
      // The wrapper keeps the content in view when the table scrolls sideways.
      h('div', { attrs: { class: c.drawerContent } }, content)
    )
  );
}

export function describeGroupRow<TRow>(
  table: TableInstance<TRow>,
  group: RowGroup<TRow>,
  options: TableViewOptions<TRow> = {}
): ViewElement {
  const collapsible = table.getSchema().features?.grouping?.collapsible ?? false;
  const label = h('span', null, options.renderGroupHeader?.(group) ?? String(group.value));
  const count = h('span', { attrs: { class: c.groupCount } }, group.rows.length);
  return h(
    'tr',
    {
      key: `group:${group.key}`,
      attrs: {
        'data-ui': PARTS.groupRow,
        'data-group': group.key,
        'data-collapsed': group.isCollapsed ? 'true' : undefined,
        class: c.groupRow,
      },
    },
    h(
      'td',
      { attrs: { colspan: fullSpan(table), class: c.groupCell } },
      collapsible
        ? h(
            'button',
            {
              attrs: {
                type: 'button',
                class: c.groupToggle,
                'aria-expanded': String(!group.isCollapsed),
              },
              on: { click: () => table.toggleGroupCollapsed(group.key) },
            },
            chevron(c.groupChevron),
            label,
            count
          )
        : h('span', { attrs: { class: c.groupToggle } }, label, count)
    )
  );
}

/** The row shown in place of data while loading, empty or failed. */
export function describeStatusRow<TRow>(
  table: TableInstance<TRow>,
  status: TableStatus,
  content: ViewChild
): ViewElement {
  return h(
    'tr',
    {
      key: `status:${status}`,
      attrs: { 'data-ui': PARTS.status, 'data-status': status, class: c.statusRow },
    },
    h(
      'td',
      { attrs: { colspan: fullSpan(table), class: c.statusCell } },
      h('div', { attrs: { class: c.statusContent } }, content)
    )
  );
}

export function describeBody<TRow>(
  table: TableInstance<TRow>,
  options: TableViewOptions<TRow> = {}
): ViewElement {
  const { slots, renderDrawer } = resolve(options);
  const model = table.getRowModel();
  const status = getEffectiveStatus(table);

  const withDrawer = (row: Row<TRow>): ViewChild => [
    describeRow(table, row, options),
    row.isExpanded && renderDrawer && describeDrawer(table, row, renderDrawer(row)),
  ];

  let content: ViewChild;
  if (status === 'error' || (status !== 'idle' && model.rows.length === 0)) {
    content = describeStatusRow(table, status, slots[status as keyof typeof slots]);
  } else if (model.groups) {
    content = model.groups.map((group) => [
      describeGroupRow(table, group, options),
      !group.isCollapsed && group.rows.map(withDrawer),
    ]);
  } else {
    content = model.rows.map(withDrawer);
  }

  return h(
    'tbody',
    { attrs: { ...getBodyAttributes({ busy: status === 'loading' }), class: c.body } },
    content
  );
}

// ---------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------

/** The whole table, ready to draw. */
export function describeTable<TRow>(
  table: TableInstance<TRow>,
  options: TableViewOptions<TRow> = {}
): ViewElement {
  const { slots } = resolve(options);
  const status = getEffectiveStatus(table);
  const hasRows = table.getRowModel().rows.length > 0;

  const element = h(
    'table',
    { attrs: { ...getElementAttributes(), class: c.table } },
    describeHead(table, options),
    describeBody(table, options)
  );

  return h(
    'div',
    {
      attrs: { ...table.getRootAttributes(), 'data-status': status, class: c.root },
      style: { '--_max-height': options.maxHeight, '--_sticky-top': options.stickyTop },
    },
    // `page` layout drops the horizontal scroll wrapper so a sticky header can stick to the page.
    table.getOptions().layout === 'page'
      ? element
      : h('div', { attrs: { 'data-ui': PARTS.scroll, class: c.scroll } }, element),
    status === 'loading' &&
      hasRows &&
      h(
        'div',
        {
          key: 'overlay',
          attrs: { 'data-ui': PARTS.status, 'data-status': 'loading', class: c.statusOverlay },
        },
        slots.loading
      )
  );
}
