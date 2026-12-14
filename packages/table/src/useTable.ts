import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  assertSchema,
  buildRowModel,
  createInitialState,
  getCellAttributes,
  getColumnSort,
  getEffectiveStatus,
  getHeaderCellAttributes,
  getHeaderGroups,
  getPinLayout,
  getRootAttributes,
  getRowAttributes,
  getSelectedKeys,
  getSelectionSummary,
  getVisibleColumns,
  type PinLayout,
  pinColumnTo,
  resolveFeatures,
  resolveUpdater,
  setColumnVisible,
  setFlag,
  setSelectionForKeys,
  TABLE_STATE_KEYS,
  type TableInstance,
  type TableOptions,
  type TableState,
  type TableStateKey,
  toggleColumnSort,
  toggleRowSelection,
  type Updater,
} from './core';

const handlerName = <K extends TableStateKey>(key: K) =>
  `on${key.charAt(0).toUpperCase()}${key.slice(1)}Change` as `on${Capitalize<K>}Change`;

/**
 * A table's state, and everything worked out from it, for the parts that draw the table.
 *
 * ```tsx
 * const table = useTable({ schema, data });
 * <Table.Root table={table}>…</Table.Root>
 * ```
 *
 * **State.** The table keeps its own sorting, selection, open rows, hidden and pinned columns
 * and collapsed groups. Pass any of them in `state` and that one is yours instead: the table
 * reports a change through `on<Slice>Change` and waits to be given the new value. That is the
 * list-screen pattern, where the server sorts.
 *
 * **Rules.** What the next sort is after a click, what "select all" means, which rows can open:
 * these are plain functions in `./core`. This hook holds the state and calls them.
 *
 * **The handle.** What comes back changes identity whenever the table would draw differently
 * (new state, new data, a changed option), and only then. So it behaves like any other React
 * value: pass it to a memoised component, or list it in a dependency array.
 */
export const useTable = <TRow>(options: TableOptions<TRow>): TableInstance<TRow> => {
  const { schema, data, status, layout, clientSorting, comparators, accessors, skipValidation } =
    options;

  // A schema is checked when it is first seen, and again if it is replaced.
  useMemo(() => {
    if (!skipValidation) assertSchema(schema);
  }, [schema, skipValidation]);

  // ---- State ------------------------------------------------------------------------------

  const [own, setOwn] = useState<TableState>(() =>
    createInitialState(schema, options.initialState)
  );

  // Each slice is the screen's when the screen passes it, and the table's own otherwise.
  const given = options.state ?? {};
  const sorting = given.sorting ?? own.sorting;
  const rowSelection = given.rowSelection ?? own.rowSelection;
  const expanded = given.expanded ?? own.expanded;
  const columnVisibility = given.columnVisibility ?? own.columnVisibility;
  const columnPinning = given.columnPinning ?? own.columnPinning;
  const collapsedGroups = given.collapsedGroups ?? own.collapsedGroups;
  const state = useMemo<TableState>(
    () => ({ sorting, rowSelection, expanded, columnVisibility, columnPinning, collapsedGroups }),
    [sorting, rowSelection, expanded, columnVisibility, columnPinning, collapsedGroups]
  );

  // ---- Worked out from the state --------------------------------------------------------------

  const rowModel = useMemo(
    () =>
      buildRowModel(
        data,
        schema,
        { sorting, rowSelection, expanded, collapsedGroups },
        { clientSorting, comparators, accessors }
      ),
    [
      data,
      schema,
      sorting,
      rowSelection,
      expanded,
      collapsedGroups,
      clientSorting,
      comparators,
      accessors,
    ]
  );
  const visibleColumns = useMemo(
    () => getVisibleColumns(schema, { columnVisibility, columnPinning }),
    [schema, columnVisibility, columnPinning]
  );
  const headerGroups = useMemo(() => getHeaderGroups(visibleColumns), [visibleColumns]);
  // Pins are ignored in the `page` layout, where the table does not scroll sideways itself.
  const pinLayout = useMemo(
    () =>
      layout === 'page'
        ? new Map<string, PinLayout>()
        : getPinLayout(schema, { columnVisibility, columnPinning }),
    [schema, layout, columnVisibility, columnPinning]
  );

  // ---- Changing the state ---------------------------------------------------------------------

  // What an action reads when it runs: the newest options and state, whichever render the
  // handle it was called on came from.
  const latest = useRef({ options, state, rowModel });
  useLayoutEffect(() => {
    latest.current = { options, state, rowModel };
  });

  /**
   * The one way state changes. Works out a slice's next value, reports it to the screen, and
   * keeps it here only when the screen does not control that slice.
   */
  const update = useCallback(<K extends TableStateKey>(key: K, updater: Updater<TableState[K]>) => {
    const now = latest.current;
    const next = resolveUpdater(updater, now.state[key]);
    if (Object.is(next, now.state[key])) return;

    const report = now.options[handlerName(key)] as ((value: TableState[K]) => void) | undefined;
    report?.(next);
    now.options.onStateChange?.({ ...now.state, [key]: next });

    if (now.options.state?.[key] === undefined) {
      // Noted at once, so a second change in the same event builds on this one.
      latest.current = { ...now, state: { ...now.state, [key]: next } };
      setOwn((previous) => ({ ...previous, [key]: next }));
    }
  }, []);

  // ---- The handle -----------------------------------------------------------------------------

  return useMemo<TableInstance<TRow>>(() => {
    const requireColumn = (columnId: string) => {
      const column = schema.columns.find((c) => c.id === columnId);
      if (!column) throw new Error(`Unknown column "${columnId}"`);
      return column;
    };

    return {
      getSchema: () => schema,
      getState: () => state,
      setState: (updater) => {
        const current = latest.current.state;
        const next = resolveUpdater(updater, current);
        for (const key of TABLE_STATE_KEYS) {
          if (!Object.is(next[key], current[key])) update(key, next[key] as never);
        }
      },
      getStatus: () => getEffectiveStatus(status, rowModel.rows.length),

      getRowModel: () => rowModel,
      getVisibleColumns: () => visibleColumns,
      getHeaderGroups: () => headerGroups,
      getColumn: (columnId) => schema.columns.find((c) => c.id === columnId),
      getPinLayout: () => pinLayout,
      getColumnPinLayout: (columnId) => pinLayout.get(columnId),

      getColumnSort: (columnId) => getColumnSort(sorting, columnId),
      toggleSort: (columnId) => {
        if (!requireColumn(columnId).sortable) return;
        const { multiSort, allowSortClear } = latest.current.options;
        update('sorting', (current) =>
          toggleColumnSort(current, columnId, { multi: multiSort, allowClear: allowSortClear })
        );
      },
      setSorting: (updater) => update('sorting', updater),

      toggleRowSelected: (key, value) => {
        const mode = resolveFeatures(latest.current.options.schema).selection;
        update('rowSelection', (current) => toggleRowSelection(current, key, value, mode));
      },
      toggleAllRowsSelected: (value) => {
        if (resolveFeatures(latest.current.options.schema).selection !== 'multiple') return;
        const { keys } = latest.current.rowModel;
        update('rowSelection', (current) =>
          setSelectionForKeys(current, keys, value ?? getSelectionSummary(keys, current) !== 'all')
        );
      },
      getSelectionSummary: () => getSelectionSummary(rowModel.keys, rowSelection),
      getSelectedKeys: () => getSelectedKeys(rowSelection),

      toggleExpanded: (key, value) => {
        if (!latest.current.options.schema.features?.expandable) return;
        // A row that cannot expand can still be closed (its state may predate the rule), never opened.
        const canExpand = latest.current.rowModel.rowsByKey.get(key)?.canExpand ?? true;
        update('expanded', (current) =>
          setFlag(current, key, canExpand ? (value ?? !current[key]) : false)
        );
      },

      setColumnVisibility: (columnId, visible) => {
        requireColumn(columnId);
        update('columnVisibility', (current) => setColumnVisible(current, columnId, visible));
      },
      pinColumn: (columnId, side) => {
        requireColumn(columnId);
        update('columnPinning', (current) => pinColumnTo(current, columnId, side));
      },

      toggleGroupCollapsed: (groupKey, value) => {
        if (!latest.current.options.schema.features?.grouping) return;
        update('collapsedGroups', (current) =>
          setFlag(current, groupKey, value ?? !current[groupKey])
        );
      },

      getRootAttributes: () => getRootAttributes(schema, { status, layout }),
      getHeaderCellAttributes: (columnId) =>
        getHeaderCellAttributes(requireColumn(columnId), state, pinLayout.get(columnId)),
      getCellAttributes: (columnId) =>
        getCellAttributes(requireColumn(columnId), state, pinLayout.get(columnId)),
      getRowAttributes: (row, rowOptions) => getRowAttributes(row, schema, rowOptions),
    };
  }, [
    schema,
    status,
    layout,
    state,
    sorting,
    rowSelection,
    rowModel,
    visibleColumns,
    headerGroups,
    pinLayout,
    update,
  ]);
};
