import {
  createTable,
  describeTable,
  foreign,
  type TableInstance,
  type TableOptions,
  type TableViewOptions,
  type ViewCells,
  type ViewChild,
} from '@future-standard-ui/table-core';
import { createRoot } from '@future-standard-ui/view/dom';

/** Content a plain-DOM screen can supply: a description, text, or an element it built itself. */
export type DomContent = ViewChild | Node;

type DomViewOptions<TRow> = Omit<
  TableViewOptions<TRow>,
  'cells' | 'slots' | 'renderDrawer' | 'renderGroupHeader'
> & {
  /** Cell type name → cell. A cell may return a description, text, or a DOM node. */
  cells?: Record<string, (...args: Parameters<ViewCells<TRow>[string]>) => DomContent>;
  slots?: { loading?: DomContent; empty?: DomContent; error?: DomContent };
  renderDrawer?: (
    ...args: Parameters<NonNullable<TableViewOptions<TRow>['renderDrawer']>>
  ) => DomContent;
  renderGroupHeader?: (
    ...args: Parameters<NonNullable<TableViewOptions<TRow>['renderGroupHeader']>>
  ) => DomContent;
};

export type MountTableOptions<TRow = unknown> = TableOptions<TRow> & DomViewOptions<TRow>;

export type MountedTable<TRow = unknown> = {
  /** The core instance: read state, or drive it (`table.toggleSort('name')`). */
  table: TableInstance<TRow>;
  /** Push new options: new data, controlled state, a changed status, different slots. */
  update: (patch: Partial<MountTableOptions<TRow>>) => void;
  /** Stop listening and remove the table from the page. */
  destroy: () => void;
};

const VIEW_KEYS = [
  'cells',
  'slots',
  'labels',
  'getRowHints',
  'renderDrawer',
  'renderGroupHeader',
  'onCellAction',
  'maxHeight',
  'stickyTop',
] as const satisfies readonly (keyof DomViewOptions<unknown>)[];

const split = <TRow>(options: Partial<MountTableOptions<TRow>>) => {
  const core: Record<string, unknown> = {};
  const view: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(options)) {
    if ((VIEW_KEYS as readonly string[]).includes(key)) view[key] = value;
    else core[key] = value;
  }
  return {
    core: core as Partial<TableOptions<TRow>>,
    view: view as DomViewOptions<TRow>,
  };
};

/** A DOM node is not a description; mark it so the renderer places it as is. */
const content = (value: DomContent): ViewChild =>
  typeof Node !== 'undefined' && value instanceof Node ? foreign(value) : (value as ViewChild);

const toViewOptions = <TRow>(options: DomViewOptions<TRow>): TableViewOptions<TRow> => {
  const { cells, slots, renderDrawer, renderGroupHeader, ...rest } = options;
  return {
    ...rest,
    cells:
      cells &&
      Object.fromEntries(
        Object.entries(cells).map(([type, cell]) => [type, (context) => content(cell(context))])
      ),
    slots: slots && {
      loading: content(slots.loading),
      empty: content(slots.empty),
      error: content(slots.error),
    },
    renderDrawer: renderDrawer && ((row) => content(renderDrawer(row))),
    renderGroupHeader: renderGroupHeader && ((group) => content(renderGroupHeader(group))),
  };
};

/**
 * Draw a table into `container` with no framework. The table redraws itself, in place, whenever
 * its state changes or `update` is called.
 *
 * ```ts
 * const mounted = mountTable(document.querySelector('#cameras'), { schema, data });
 * mounted.update({ data: nextPage });
 * ```
 */
export const mountTable = <TRow = unknown>(
  container: Element,
  options: MountTableOptions<TRow>
): MountedTable<TRow> => {
  const initial = split(options);
  let viewOptions = initial.view;
  const table = createTable<TRow>(initial.core as TableOptions<TRow>);
  const root = createRoot(container);

  const draw = () => root.render(describeTable(table, toViewOptions(viewOptions)));
  const unsubscribe = table.subscribe(draw);
  draw();

  return {
    table,
    update: (patch) => {
      const next = split(patch);
      viewOptions = { ...viewOptions, ...next.view };
      // Core options notify subscribers, which redraws. View-only changes need a redraw by hand.
      if (Object.keys(next.core).length > 0) table.setOptions(next.core);
      else draw();
    },
    destroy: () => {
      unsubscribe();
      root.destroy();
    },
  };
};
