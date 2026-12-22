import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  assertSchema,
  buildRowModel,
  createInitialState,
  getCellAttributes,
  getColumnsWithoutDivider,
  getEffectiveStatus,
  getHeaderCellAttributes,
  getHeaderGroups,
  getPinLayout,
  getRootAttributes,
  getRowAttributes,
  getSelectionSummary,
  getVisibleColumns,
  resolveFeatures,
  resolveUpdater,
  setFlag,
  setSelectionForKeys,
  type TableHandle,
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
 * **What comes back** is the state, what is worked out from it (`rows`, `columns`, …) and the
 * actions (`toggleSort`, …). It is a new object whenever the table would draw differently (new
 * state, new data, a changed option), and only then. So it behaves like any other React value:
 * pass it to a memoised component, or list it in a dependency array.
 *
 * **Hidden and pinned columns** start from the schema. To change them while the table is shown,
 * hold that part of the state yourself and pass it in `state`.
 */
export const useTable = <TRow>(options: TableOptions<TRow>): TableHandle<TRow> => {
  const { schema, data, status, clientSorting, comparators, accessors, skipValidation } = options;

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
  const columns = useMemo(
    () => getVisibleColumns(schema, { columnVisibility, columnPinning }),
    [schema, columnVisibility, columnPinning]
  );
  const headerGroups = useMemo(() => getHeaderGroups(columns), [columns]);
  const withoutDivider = useMemo(
    () => getColumnsWithoutDivider(schema, columns),
    [schema, columns]
  );
  const pinLayout = useMemo(
    () => getPinLayout(schema, { columnVisibility, columnPinning }),
    [schema, columnVisibility, columnPinning]
  );

  // ---- Changing the state ---------------------------------------------------------------------

  // What an action reads when it runs: the newest options and state, whichever render the
  // function was handed out in.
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

  // ---- What comes back ------------------------------------------------------------------------

  return useMemo<TableHandle<TRow>>(() => {
    const columnOf = (columnId: string) => {
      const column = schema.columns.find((c) => c.id === columnId);
      if (!column) throw new Error(`Unknown column "${columnId}"`);
      return column;
    };

    return {
      schema,
      state,
      status: getEffectiveStatus(status, rowModel.rows.length),

      rows: rowModel.rows,
      groups: rowModel.groups,
      columns,
      headerGroups,
      pinLayout,
      selection: getSelectionSummary(rowModel.keys, rowSelection),

      toggleSort: (columnId) => {
        if (!columnOf(columnId).sortable) return;
        const { multiSort, allowSortClear } = latest.current.options;
        update('sorting', (current) =>
          toggleColumnSort(current, columnId, { multi: multiSort, allowClear: allowSortClear })
        );
      },
      toggleRowSelected: (key, value) => {
        if (!resolveFeatures(latest.current.options.schema).selection) return;
        update('rowSelection', (current) => toggleRowSelection(current, key, value));
      },
      toggleAllRowsSelected: (value) => {
        if (!resolveFeatures(latest.current.options.schema).selection) return;
        const { keys } = latest.current.rowModel;
        update('rowSelection', (current) =>
          setSelectionForKeys(current, keys, value ?? getSelectionSummary(keys, current) !== 'all')
        );
      },
      toggleExpanded: (key, value) => {
        if (!latest.current.options.schema.features?.expandable) return;
        // A row that cannot expand can still be closed (its state may predate the rule), never opened.
        const canExpand = latest.current.rowModel.rowsByKey.get(key)?.canExpand ?? true;
        update('expanded', (current) =>
          setFlag(current, key, canExpand ? (value ?? !current[key]) : false)
        );
      },
      toggleGroupCollapsed: (groupKey, value) => {
        if (!latest.current.options.schema.features?.grouping) return;
        update('collapsedGroups', (current) =>
          setFlag(current, groupKey, value ?? !current[groupKey])
        );
      },

      rootAttributes: getRootAttributes(schema, { status }),
      getHeaderCellAttributes: (columnId) =>
        getHeaderCellAttributes(
          columnOf(columnId),
          state,
          pinLayout.get(columnId),
          !withoutDivider.has(columnId)
        ),
      getCellAttributes: (columnId) =>
        getCellAttributes(
          columnOf(columnId),
          state,
          pinLayout.get(columnId),
          !withoutDivider.has(columnId)
        ),
      getRowAttributes: (row, hints) => getRowAttributes(row, schema, hints),
    };
  }, [
    schema,
    status,
    state,
    rowSelection,
    rowModel,
    columns,
    headerGroups,
    pinLayout,
    withoutDivider,
    update,
  ]);
};
