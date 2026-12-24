/**
 * The table's parts as React components.
 *
 * Each part draws one element of the table with its attributes, and its usual content when given
 * no children. Passing `children` replaces that content, which is how a screen composes its own
 * structure. Every part accepts its native element's props.
 *
 * The table's state comes from `useTable`, and its rules and sums from `./core`; these
 * components only draw.
 */
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { defaultCellRenderers, resolveCellRenderer } from './cells/builtin';
import {
  type CellRenderers,
  TableContext,
  type TableContextValue,
  type TableSlots,
  useTableContext,
} from './context';
import {
  type CellActionEvent,
  type ColumnSchema,
  compactAttributes,
  defaultLabels,
  getBodyAttributes,
  getElementAttributes,
  getHeadAttributes,
  getPinStyle,
  getUtilityColumnCount,
  hasHeaderGroups,
  PARTS,
  PIN_OFFSET_VAR,
  type RowGroup,
  type RowHints,
  type Row as RowModelRow,
  resolveFeatures,
  resolveLayout,
  type TableHandle,
  type TableLabels,
  type TableStatus,
  UTILITY_WIDTH_VAR,
} from './core';
import styles from './Table.module.css';

const cx = (...classes: Array<string | undefined | false>) => classes.filter(Boolean).join(' ');

/**
 * Breakpoint visibility a group header cell can safely carry: only when every column in the
 * group agrees. A merged `colSpan` cannot respond to container queries, so a group mixing
 * visibilities keeps its full span at every width.
 */
const sharedVisibility = (columns: Array<ColumnSchema | undefined>) => {
  const first = columns[0];
  const same = (key: 'visibleFrom' | 'visibleUntil') =>
    columns.every((column) => column?.[key] === first?.[key]) ? first?.[key] : undefined;
  return { visibleFrom: same('visibleFrom'), visibleUntil: same('visibleUntil') };
};

/**
 * Utility (select / expand) cells stick to the start edge like pinned columns; their offset is a
 * multiple of the utility width the stylesheet owns.
 */
const utility = (kind: 'select' | 'expand' | 'group', index: number) => ({
  'data-utility': kind,
  style: {
    [PIN_OFFSET_VAR]: index === 0 ? '0px' : `calc(var(${UTILITY_WIDTH_VAR}) * ${index})`,
  } as CSSProperties,
});

/** Columns plus the leading utility columns: what a full-width cell has to span. */
const fullSpan = <TRow,>(table: TableHandle<TRow>): number =>
  table.columns.length + getUtilityColumnCount(table.schema);

const STROKE = {
  width: 12,
  height: 12,
  viewBox: '0 0 12 12',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  focusable: false,
} as const;

const Chevron = ({ className }: { className?: string }) => (
  <svg className={className} aria-hidden='true' {...STROKE}>
    <path d='M4 2l4 4-4 4' />
  </svg>
);

/** Two stacked chevrons; the active one is emphasised through `[data-sort]` on the header cell. */
const SortIcon = () => (
  <svg data-ui={PARTS.sortIcon} className={styles.sortIcon} aria-hidden='true' {...STROKE}>
    <path data-ui={PARTS.sortUp} className={styles.sortIconUp} d='M3 5l3-3 3 3' />
    <path data-ui={PARTS.sortDown} className={styles.sortIconDown} d='M3 7l3 3 3-3' />
  </svg>
);

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export type RootProps<TRow> = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  table: TableHandle<TRow>;
  children?: ReactNode;
  /** Cell type name → renderer. Merged over the built-in `text` and `composite`. */
  cells?: CellRenderers<TRow>;
  /** Content for loading / empty / error. */
  slots?: TableSlots;
  /** Override accessible names for controls without visible text. */
  labels?: Partial<TableLabels>;
  /** Per-row `tone` / `state` hints, e.g. dim a pending row. */
  getRowHints?: (row: RowModelRow<TRow>) => RowHints | undefined;
  /**
   * The key of the row open elsewhere on the screen, in a side panel or a quick view. That row is
   * highlighted and marked as the current one. It is the screen's to hold: set it when the panel
   * opens, clear it when it closes. Separate from selection, which is the rows ticked.
   */
  activeRowKey?: string;
  /**
   * Content for an open row's drawer. Without it there is nothing to open, so an expandable
   * table's toggles are disabled.
   */
  renderDrawer?: (row: RowModelRow<TRow>) => ReactNode;
  /** Custom group header content. Defaults to the group value as text. */
  renderGroupHeader?: (group: RowGroup<TRow>) => ReactNode;
  /** Receives actions emitted by cells (action buttons, switches, links without a URL). */
  onCellAction?: (event: CellActionEvent<TRow>) => void;
  /**
   * A height for the table to scroll in. A sticky header then stays at the top of the table.
   * Without it the table is as tall as its rows, the page scrolls, and a sticky header stays at
   * the top of the screen.
   */
  maxHeight?: string;
  /**
   * How far below the top of the screen a sticky header rests: the height of a bar fixed across
   * the top, for example. For every table in a product, set the theme's `--table-sticky-offset`
   * instead. It has no effect in a table with `maxHeight`, whose header sticks inside it.
   */
  stickyOffset?: string;
};

/** The root: the table's attributes and sizing, its content, and the loading overlay. */
export const Root = <TRow,>({
  table,
  cells,
  slots,
  labels,
  getRowHints,
  activeRowKey,
  renderDrawer,
  renderGroupHeader,
  onCellAction,
  maxHeight,
  stickyOffset,
  className,
  style,
  children,
  ...props
}: RootProps<TRow>) => {
  const value = useMemo<TableContextValue<TRow>>(
    () => ({
      table,
      cells: { ...(defaultCellRenderers as CellRenderers<TRow>), ...cells },
      slots: slots ?? {},
      labels: { ...defaultLabels, ...labels },
      getRowHints,
      activeRowKey,
      renderDrawer,
      renderGroupHeader,
      onCellAction,
    }),
    [
      table,
      cells,
      slots,
      labels,
      getRowHints,
      activeRowKey,
      renderDrawer,
      renderGroupHeader,
      onCellAction,
    ]
  );

  const { status } = table;
  const showOverlay = status === 'loading' && table.rows.length > 0;

  return (
    <TableContext value={value}>
      <div
        {...compactAttributes({
          ...table.rootAttributes,
          'data-status': status,
          'data-layout': resolveLayout(maxHeight),
        })}
        className={cx(styles.root, className)}
        style={
          {
            '--_max-height': maxHeight,
            '--_sticky-offset': stickyOffset,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
        {showOverlay && (
          <div data-ui={PARTS.statusOverlay} data-status='loading' className={styles.statusOverlay}>
            {value.slots.loading}
          </div>
        )}
      </div>
    </TableContext>
  );
};

// ---------------------------------------------------------------------------
// Scroll / Element
// ---------------------------------------------------------------------------

/** The wrapper that scrolls the table sideways (and vertically, when it has a maximum height). */
export const Scroll = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
  <div data-ui={PARTS.scroll} className={cx(styles.scroll, className)} {...props} />
);

/** The `<table>` element. */
export const Element = ({ className, ...props }: ComponentPropsWithRef<'table'>) => (
  <table {...getElementAttributes()} className={cx(styles.table, className)} {...props} />
);

// ---------------------------------------------------------------------------
// Head
// ---------------------------------------------------------------------------

const SelectAll = () => {
  const { table, labels } = useTableContext();
  const summary = table.selection;
  const ref = useRef<HTMLInputElement>(null);

  // `indeterminate` is a property of the element, not an attribute React can set.
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = summary === 'some';
  }, [summary]);

  return (
    <input
      ref={ref}
      type='checkbox'
      data-ui={PARTS.selectAll}
      className={styles.checkbox}
      aria-label={labels.selectAll}
      checked={summary === 'all'}
      disabled={table.rows.length === 0}
      onChange={(event) => table.toggleAllRowsSelected(event.currentTarget.checked)}
    />
  );
};

/** The header. Without children: the group row (when columns declare groups) and the column headers. */
export const Head = ({ children, className, ...props }: ComponentPropsWithRef<'thead'>) => {
  const { table, labels } = useTableContext();
  const { columns } = table;
  const features = resolveFeatures(table.schema);
  const utilityCount = getUtilityColumnCount(table.schema);
  const selectable = features.selection;

  return (
    <thead {...getHeadAttributes()} className={cx(styles.head, className)} {...props}>
      {children ?? (
        <>
          {hasHeaderGroups(columns) && (
            <tr data-ui={PARTS.groupHeaderRow} className={styles.groupHeaderRow}>
              {utilityCount > 0 && (
                <th
                  colSpan={utilityCount}
                  data-ui={PARTS.utilityHeader}
                  className={styles.utilityHeader}
                  {...utility('group', 0)}
                />
              )}
              {table.headerGroups.map((group) => {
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
                    colSpan={group.span}
                    scope='colgroup'
                    className={styles.groupHeaderCell}
                  >
                    {group.title}
                  </th>
                );
              })}
            </tr>
          )}
          <tr data-ui={PARTS.headerRow} className={styles.headerRow}>
            {selectable && (
              <th
                scope='col'
                data-ui={PARTS.utilityHeader}
                className={styles.utilityHeader}
                {...utility('select', 0)}
              >
                <SelectAll />
              </th>
            )}
            {features.expandable && (
              <th
                scope='col'
                data-ui={PARTS.utilityHeader}
                className={styles.utilityHeader}
                {...utility('expand', selectable ? 1 : 0)}
              >
                <span className={styles.srOnly}>{labels.expandColumn}</span>
              </th>
            )}
            {columns.map((column) => (
              <HeaderCell key={column.id} column={column} />
            ))}
          </tr>
        </>
      )}
    </thead>
  );
};

export type HeaderCellProps = ComponentPropsWithRef<'th'> & {
  column: ColumnSchema;
};

/** A column's header cell, with its sort button when the column sorts. Children replace the header text. */
export const HeaderCell = ({ column, children, className, style, ...props }: HeaderCellProps) => {
  const { table } = useTableContext();
  const pin = table.pinLayout.get(column.id);
  const label = (
    <span data-ui={PARTS.headerLabel} className={styles.headerText}>
      {children ?? column.header}
    </span>
  );

  return (
    <th
      scope='col'
      {...compactAttributes(table.getHeaderCellAttributes(column.id))}
      className={cx(styles.headerCell, className)}
      style={{
        width: column.width,
        // A declared width is a floor: the table grows past its container and scrolls rather than
        // squeezing columns. Pinned columns are locked exactly, since neighbours' offsets depend
        // on them.
        minWidth: column.minWidth ?? column.width,
        maxWidth: column.maxWidth ?? (pin ? column.width : undefined),
        ...getPinStyle(pin),
        ...style,
      }}
      {...props}
    >
      {column.sortable ? (
        <button
          type='button'
          data-ui={PARTS.sortButton}
          className={styles.sortButton}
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

// ---------------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------------

/** The body. Without children: the rows (under their group rows when grouped), drawers and status. */
export const Body = <TRow,>({ children, className, ...props }: ComponentPropsWithRef<'tbody'>) => {
  const { table, slots, renderDrawer } = useTableContext<TRow>();
  const { groups, status } = table;

  const withDrawer = (row: RowModelRow<TRow>) => [
    <Row key={`row:${row.key}`} row={row} />,
    row.isExpanded && renderDrawer && (
      <Drawer key={`drawer:${row.key}`} row={row}>
        {renderDrawer(row)}
      </Drawer>
    ),
  ];

  const rows = (): ReactNode => {
    if (status === 'error' || (status !== 'idle' && table.rows.length === 0)) {
      return <Status status={status}>{slots[status as keyof TableSlots]}</Status>;
    }
    if (groups) {
      return groups.map((group) => [
        <GroupRow key={`group:${group.key}`} group={group} />,
        !group.isCollapsed && group.rows.map(withDrawer),
      ]);
    }
    return table.rows.map(withDrawer);
  };

  return (
    <tbody
      {...compactAttributes(getBodyAttributes({ busy: status === 'loading' }))}
      className={cx(styles.body, className)}
      {...props}
    >
      {children ?? rows()}
    </tbody>
  );
};

// ---------------------------------------------------------------------------
// Row / Cell
// ---------------------------------------------------------------------------

/**
 * The button that opens and closes a row's drawer. Every row gets one when the table is
 * expandable, so the column stays aligned. It is disabled, which the stylesheet draws ghosted,
 * on a row that cannot expand, and on every row when the table is given nothing to show in a
 * drawer (`renderDrawer`).
 */
const ExpandToggle = <TRow,>({ row }: { row: RowModelRow<TRow> }) => {
  const { table, labels, renderDrawer } = useTableContext<TRow>();
  const canOpen = row.canExpand && Boolean(renderDrawer);
  const open = canOpen && row.isExpanded;
  return (
    <button
      type='button'
      data-ui={PARTS.expandToggle}
      className={styles.expandToggle}
      aria-expanded={open}
      aria-label={open ? labels.collapseRow : labels.expandRow}
      disabled={!canOpen}
      onClick={() => table.toggleExpanded(row.key)}
    >
      <Chevron />
    </button>
  );
};

export type RowProps<TRow> = ComponentPropsWithRef<'tr'> & {
  row: RowModelRow<TRow>;
};

/** A data row. Without children: the select and expand cells, then one cell per column. */
export const Row = <TRow,>({ row, children, className, ...props }: RowProps<TRow>) => {
  const { table, labels, getRowHints, activeRowKey, renderDrawer } = useTableContext<TRow>();
  const features = resolveFeatures(table.schema);
  const selectable = features.selection;
  const hints = {
    ...getRowHints?.(row),
    hasDrawer: Boolean(renderDrawer),
    active: activeRowKey !== undefined && row.key === activeRowKey,
  };

  return (
    <tr
      {...compactAttributes(table.getRowAttributes(row, hints))}
      className={cx(styles.row, className)}
      {...props}
    >
      {children ?? (
        <>
          {selectable && (
            <td
              data-ui={PARTS.utilityCell}
              className={styles.utilityCell}
              {...utility('select', 0)}
            >
              <input
                type='checkbox'
                data-ui={PARTS.selectRow}
                className={styles.checkbox}
                aria-label={labels.selectRow(row as RowModelRow<never>)}
                checked={row.isSelected}
                onChange={(event) => table.toggleRowSelected(row.key, event.currentTarget.checked)}
              />
            </td>
          )}
          {features.expandable && (
            <td
              data-ui={PARTS.utilityCell}
              className={styles.utilityCell}
              {...utility('expand', selectable ? 1 : 0)}
            >
              <ExpandToggle row={row} />
            </td>
          )}
          {table.columns.map((column) => (
            <Cell key={column.id} row={row} column={column} />
          ))}
        </>
      )}
    </tr>
  );
};

export type CellProps<TRow> = ComponentPropsWithRef<'td'> & {
  row: RowModelRow<TRow>;
  column: ColumnSchema;
};

/** One body cell. Without children: whatever the column's cell type draws. */
export const Cell = <TRow,>({
  row,
  column,
  children,
  className,
  style,
  ...props
}: CellProps<TRow>) => {
  const { table, cells, onCellAction } = useTableContext<TRow>();
  const draw = resolveCellRenderer(cells, column.cell?.type ?? 'text');
  const pinStyle = getPinStyle(table.pinLayout.get(column.id));

  return (
    <td
      {...compactAttributes(table.getCellAttributes(column.id))}
      className={cx(styles.cell, className)}
      style={pinStyle || style ? ({ ...pinStyle, ...style } as CSSProperties) : undefined}
      {...props}
    >
      <span data-ui={PARTS.cellContent} className={styles.cellContent}>
        {children ??
          draw({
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

// ---------------------------------------------------------------------------
// Group row / Drawer / Status
// ---------------------------------------------------------------------------

export type GroupRowProps<TRow> = ComponentPropsWithRef<'tr'> & {
  group: RowGroup<TRow>;
};

/** The row that heads a group. Children replace the group's label. */
export const GroupRow = <TRow,>({ group, children, className, ...props }: GroupRowProps<TRow>) => {
  const { table, renderGroupHeader } = useTableContext<TRow>();
  const collapsible = table.schema.features?.grouping?.collapsible ?? false;
  const label = <span>{children ?? renderGroupHeader?.(group) ?? String(group.value)}</span>;
  const count = (
    <span data-ui={PARTS.groupCount} className={styles.groupCount}>
      {group.rows.length}
    </span>
  );

  return (
    <tr
      data-ui={PARTS.groupRow}
      data-group={group.key}
      data-collapsed={group.isCollapsed ? 'true' : undefined}
      className={cx(styles.groupRow, className)}
      {...props}
    >
      <td colSpan={fullSpan(table)} data-ui={PARTS.groupCell} className={styles.groupCell}>
        {collapsible ? (
          <button
            type='button'
            data-ui={PARTS.groupToggle}
            className={styles.groupToggle}
            aria-expanded={!group.isCollapsed}
            onClick={() => table.toggleGroupCollapsed(group.key)}
          >
            <Chevron className={styles.groupChevron} />
            {label}
            {count}
          </button>
        ) : (
          <span data-ui={PARTS.groupToggle} className={styles.groupToggle}>
            {label}
            {count}
          </span>
        )}
      </td>
    </tr>
  );
};

export type DrawerProps<TRow> = ComponentPropsWithRef<'tr'> & {
  row: RowModelRow<TRow>;
};

/** The full-width row under an expanded row. Children are its content. */
export const Drawer = <TRow,>({ row, children, className, ...props }: DrawerProps<TRow>) => {
  const { table } = useTableContext<TRow>();
  return (
    <tr
      data-ui={PARTS.drawer}
      data-key={row.key}
      className={cx(styles.drawer, className)}
      {...props}
    >
      <td colSpan={fullSpan(table)} data-ui={PARTS.drawerCell} className={styles.drawerCell}>
        {/* The wrapper keeps the content in view when the table scrolls sideways. */}
        <div data-ui={PARTS.drawerContent} className={styles.drawerContent}>
          {children}
        </div>
      </td>
    </tr>
  );
};

export type StatusProps = ComponentPropsWithRef<'tr'> & {
  status: TableStatus;
};

/** The row shown in place of data while loading, empty or failed. Children are its content. */
export const Status = ({ status, children, className, ...props }: StatusProps) => {
  const { table } = useTableContext();
  return (
    <tr
      data-ui={PARTS.status}
      data-status={status}
      className={cx(styles.statusRow, className)}
      {...props}
    >
      <td colSpan={fullSpan(table)} data-ui={PARTS.statusCell} className={styles.statusCell}>
        <div data-ui={PARTS.statusContent} className={styles.statusContent}>
          {children}
        </div>
      </td>
    </tr>
  );
};

/** Compound export so consumers can write `<Table.Root>…<Table.Body/>…`. */
export const Table = {
  Root,
  Scroll,
  Element,
  Head,
  HeaderCell,
  Body,
  Row,
  Cell,
  GroupRow,
  Drawer,
  Status,
};
