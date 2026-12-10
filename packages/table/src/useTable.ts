import { createTable, type TableInstance, type TableOptions } from '@future-standard-ui/table-core';
import { useMemo, useState, useSyncExternalStore } from 'react';

/**
 * Bind a `table-core` instance to React. The instance is created once; every render syncs the
 * latest options into it silently (React is already rendering, so no notification is needed),
 * and internal state changes re-render through `useSyncExternalStore`.
 *
 * What comes back is a handle to that instance whose identity changes whenever the table would
 * draw differently (new state, new data, a changed option). So it behaves like any other React
 * value: pass it to a memoised component, or list it in a dependency array, and the component
 * updates when the table does.
 *
 * Controlled slices work the React way: pass `state.sorting` + `onSortingChange` and the table
 * reports changes without touching your state.
 */
export const useTable = <TRow>(options: TableOptions<TRow>): TableInstance<TRow> => {
  const [table] = useState(() => createTable(options));
  table.setOptions(options, { silent: true });
  const version = useSyncExternalStore(table.subscribe, table.getVersion, table.getVersion);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the version is the reason for a new handle.
  return useMemo(() => ({ ...table }), [table, version]);
};
