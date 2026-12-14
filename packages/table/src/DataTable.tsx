import { resolveLayout, type TableOptions } from './core';
import { type RootProps, Table } from './Table';
import { useTable } from './useTable';

type CoreOptions<TRow> = Omit<TableOptions<TRow>, 'skipValidation'>;

export type DataTableProps<TRow> = CoreOptions<TRow> & Omit<RootProps<TRow>, 'table' | 'children'>;

const CORE_OPTION_KEYS = [
  'schema',
  'data',
  'state',
  'initialState',
  'onStateChange',
  'onSortingChange',
  'onRowSelectionChange',
  'onExpandedChange',
  'onColumnVisibilityChange',
  'onColumnPinningChange',
  'onCollapsedGroupsChange',
  'status',
  'layout',
  'clientSorting',
  'comparators',
  'accessors',
  'multiSort',
  'allowSortClear',
] as const satisfies readonly (keyof CoreOptions<unknown>)[];

const splitProps = <TRow,>(props: DataTableProps<TRow>) => {
  const core: Record<string, unknown> = {};
  const root: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if ((CORE_OPTION_KEYS as readonly string[]).includes(key)) core[key] = value;
    else root[key] = value;
  }
  return {
    core: core as unknown as CoreOptions<TRow>,
    root: root as unknown as Omit<RootProps<TRow>, 'table' | 'children'>,
  };
};

/**
 * The schema-driven table for the common case: pass a schema and data, wire up the state you
 * want to control, and get a full table. Compose the parts (`Table.Root` and the rest) yourself
 * when you need a different structure.
 *
 * A table with a sticky header (`features.stickyHeader`) and no height of its own (`maxHeight`)
 * sticks to the page: it is drawn with no scroll wrapper of its own, so it does not scroll
 * sideways by itself and pinned columns are ignored. Give it `maxHeight` and the header sticks
 * inside the table instead. `layout` says which, when the choice should not be worked out.
 */
export const DataTable = <TRow,>(props: DataTableProps<TRow>) => {
  const { core, root } = splitProps(props);
  const layout = resolveLayout(core.schema, { layout: core.layout, maxHeight: root.maxHeight });
  const table = useTable<TRow>({ ...core, layout });

  const element = (
    <Table.Element>
      <Table.Head />
      <Table.Body />
    </Table.Element>
  );

  return (
    <Table.Root table={table} {...root}>
      {layout === 'page' ? element : <Table.Scroll>{element}</Table.Scroll>}
    </Table.Root>
  );
};
