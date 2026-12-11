/**
 * The table's parts as React components.
 *
 * None of these decides what a part contains. Each one asks the core for the description of its
 * part (`describeRow`, `describeHeaderCell`, …), draws it with `renderView`, and layers the
 * consumer's own props on the part's element. Passing `children` replaces the part's usual
 * content, which is how a screen composes its own structure.
 */
import {
  type ColumnSchema,
  describeBody,
  describeCell,
  describeDrawer,
  describeElement,
  describeGroupRow,
  describeHead,
  describeHeaderCell,
  describeRoot,
  describeRow,
  describeScroll,
  describeStatusRow,
  foreign,
  type RowGroup,
  type Row as RowModelRow,
  type TableInstance,
  type TableStatus,
  type TableViewOptions,
  toViewChild,
  type ViewChild,
} from '@future-standard-ui/table-core';
import { renderView } from '@future-standard-ui/view/react';
import { type ComponentPropsWithRef, type ReactNode, useMemo } from 'react';
import { defaultCellRenderers } from './cells';
import {
  type CellActionEvent,
  type CellRenderers,
  defaultLabels,
  type RowHints,
  TableContext,
  type TableContextValue,
  type TableLabels,
  type TableSlots,
  useTableContext,
} from './context';

/** A part's own content, when the consumer passed any; otherwise the part draws its usual content. */
const own = (children: ReactNode): ViewChild | undefined =>
  children === undefined || children === null ? undefined : foreign(children);

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export type RootProps<TRow> = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  table: TableInstance<TRow>;
  children?: ReactNode;
  /** Cell type name → renderer. Merged over the built-in `text` and `composite`. */
  cells?: CellRenderers<TRow>;
  /** Content for loading / empty / error. */
  slots?: TableSlots;
  /** Override accessible names for controls without visible text. */
  labels?: Partial<TableLabels>;
  /** Per-row `tone` / `state` hints, e.g. dim a pending row. */
  getRowHints?: (row: RowModelRow<TRow>) => RowHints | undefined;
  /** Content for an expanded row's drawer. Required for `features.expandable` to show anything. */
  renderDrawer?: (row: RowModelRow<TRow>) => ReactNode;
  /** Custom group header content. Defaults to the group value as text. */
  renderGroupHeader?: (group: RowGroup<TRow>) => ReactNode;
  /** Receives actions emitted by cells (action buttons, switches, links without a URL). */
  onCellAction?: (event: CellActionEvent<TRow>) => void;
  /**
   * Cap the table's height; the scroll container then scrolls vertically and a sticky header
   * sticks to it. Without a cap the page scrolls and the header cannot stick.
   */
  maxHeight?: string;
  /**
   * Distance from the top of the scrolling ancestor at which a sticky header rests — the height
   * of a fixed app bar, for example. Only meaningful with `layout: 'page'`.
   */
  stickyTop?: string;
};

/**
 * The React props in the core's terms. The only translation is content: whatever a screen returns
 * from a cell, a slot or a drawer is passed through for React to place, unless it is already a
 * description.
 */
const toViewOptions = <TRow,>(props: {
  cells?: CellRenderers<TRow>;
  slots?: TableSlots;
  labels?: Partial<TableLabels>;
  getRowHints?: (row: RowModelRow<TRow>) => RowHints | undefined;
  renderDrawer?: (row: RowModelRow<TRow>) => ReactNode;
  renderGroupHeader?: (group: RowGroup<TRow>) => ReactNode;
  onCellAction?: (event: CellActionEvent<TRow>) => void;
  maxHeight?: string;
  stickyTop?: string;
}): TableViewOptions<TRow> => {
  const { cells, slots, renderDrawer, renderGroupHeader, ...rest } = props;
  return {
    ...rest,
    cells:
      cells &&
      Object.fromEntries(
        Object.entries(cells).map(([type, cell]) => [type, (context) => toViewChild(cell(context))])
      ),
    slots: slots && {
      loading: toViewChild(slots.loading),
      empty: toViewChild(slots.empty),
      error: toViewChild(slots.error),
    },
    renderDrawer: renderDrawer && ((row) => toViewChild(renderDrawer(row))),
    renderGroupHeader: renderGroupHeader && ((group) => toViewChild(renderGroupHeader(group))),
  };
};

export const Root = <TRow,>({
  table,
  cells,
  slots,
  labels,
  getRowHints,
  renderDrawer,
  renderGroupHeader,
  onCellAction,
  maxHeight,
  stickyTop,
  children,
  ...props
}: RootProps<TRow>) => {
  const value = useMemo<TableContextValue<TRow>>(
    () => ({
      table,
      view: toViewOptions({
        cells,
        slots,
        labels,
        getRowHints,
        renderDrawer,
        renderGroupHeader,
        onCellAction,
        maxHeight,
        stickyTop,
      }),
      cells: { ...(defaultCellRenderers as CellRenderers<TRow>), ...cells },
      slots: slots ?? {},
      labels: { ...defaultLabels, ...labels },
      getRowHints,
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
      renderDrawer,
      renderGroupHeader,
      onCellAction,
      maxHeight,
      stickyTop,
    ]
  );

  return (
    <TableContext value={value}>
      {renderView(describeRoot(table, value.view, foreign(children)), props)}
    </TableContext>
  );
};

// ---------------------------------------------------------------------------
// Scroll / Element
// ---------------------------------------------------------------------------

export const Scroll = ({ children, ...props }: ComponentPropsWithRef<'div'>) =>
  renderView(describeScroll(foreign(children)), props);

export const Element = ({ children, ...props }: ComponentPropsWithRef<'table'>) =>
  renderView(describeElement(foreign(children)), props);

// ---------------------------------------------------------------------------
// Head
// ---------------------------------------------------------------------------

/** The header. Without children: the group row (when columns declare groups) and the column headers. */
export const Head = ({ children, ...props }: ComponentPropsWithRef<'thead'>) => {
  const { table, view } = useTableContext();
  return renderView(describeHead(table, view, own(children)), props);
};

export type HeaderCellProps = ComponentPropsWithRef<'th'> & {
  column: ColumnSchema;
};

/** A column's header cell, with its sort button when the column sorts. Children replace the header text. */
export const HeaderCell = ({ column, children, ...props }: HeaderCellProps) => {
  const { table } = useTableContext();
  return renderView(describeHeaderCell(table, column, own(children)), props);
};

// ---------------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------------

/** The body. Without children: the rows (under their group rows when grouped), drawers and status. */
export const Body = ({ children, ...props }: ComponentPropsWithRef<'tbody'>) => {
  const { table, view } = useTableContext();
  return renderView(describeBody(table, view, own(children)), props);
};

// ---------------------------------------------------------------------------
// Row / Cell
// ---------------------------------------------------------------------------

export type RowProps<TRow> = ComponentPropsWithRef<'tr'> & {
  row: RowModelRow<TRow>;
};

/** A data row. Without children: the select and expand cells, then one cell per column. */
export const Row = <TRow,>({ row, children, ...props }: RowProps<TRow>) => {
  const { table, view } = useTableContext<TRow>();
  return renderView(describeRow(table, row, view, own(children)), props);
};

export type CellProps<TRow> = ComponentPropsWithRef<'td'> & {
  row: RowModelRow<TRow>;
  column: ColumnSchema;
};

/** One body cell. Without children: whatever the column's cell type draws. */
export const Cell = <TRow,>({ row, column, children, ...props }: CellProps<TRow>) => {
  const { table, view } = useTableContext<TRow>();
  return renderView(describeCell(table, row, column, view, own(children)), props);
};

// ---------------------------------------------------------------------------
// Group row / Drawer / Status
// ---------------------------------------------------------------------------

export type GroupRowProps<TRow> = ComponentPropsWithRef<'tr'> & {
  group: RowGroup<TRow>;
};

/** The row that heads a group. Children replace the group's label. */
export const GroupRow = <TRow,>({ group, children, ...props }: GroupRowProps<TRow>) => {
  const { table, view } = useTableContext<TRow>();
  return renderView(describeGroupRow(table, group, view, own(children)), props);
};

export type DrawerProps<TRow> = ComponentPropsWithRef<'tr'> & {
  row: RowModelRow<TRow>;
};

/** The full-width row under an expanded row. Children are its content. */
export const Drawer = <TRow,>({ row, children, ...props }: DrawerProps<TRow>) => {
  const { table } = useTableContext<TRow>();
  return renderView(describeDrawer(table, row, foreign(children)), props);
};

export type StatusProps = ComponentPropsWithRef<'tr'> & {
  status: TableStatus;
};

/** The row shown in place of data while loading, empty or failed. Children are its content. */
export const Status = ({ status, children, ...props }: StatusProps) => {
  const { table } = useTableContext();
  return renderView(describeStatusRow(table, status, foreign(children)), props);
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
