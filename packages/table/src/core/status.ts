import type { TableStatus } from './domContract';

/**
 * The status the table should *show*. An explicit status wins; with none, a table with no rows
 * shows `empty`. Shared by the root (`data-status`) and the body (status row) so they never
 * disagree.
 */
export const getEffectiveStatus = (
  status: TableStatus | undefined,
  rowCount: number
): TableStatus => {
  const explicit = status ?? 'idle';
  if (explicit !== 'idle') return explicit;
  return rowCount === 0 ? 'empty' : 'idle';
};
