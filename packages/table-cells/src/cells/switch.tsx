/** @jsxImportSource @future-standard-ui/view */
import { type Condition, evaluateCondition, type ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { type CellKit, str } from './shared';

/**
 * An on / off switch. Flipping it reports an action with the state the user asked for; the screen
 * changes the data, and the switch follows the data.
 *
 * Options: `action` (default `'switch'`), `label` (accessible name; default: the column header),
 * `enabledWhen`.
 */
export const switchCell =
  <TRow = unknown>(_kit: CellKit): ViewCell<TRow> =>
  ({ value, row, column, options, emit }) => (
    <input
      type='checkbox'
      role='switch'
      aria-checked={String(Boolean(value))}
      class={styles.switch}
      data-ui='cell-switch'
      aria-label={str(options.label) ?? column.header}
      checked={Boolean(value)}
      disabled={!evaluateCondition(options.enabledWhen as Condition | undefined, row.original)}
      onChange={({ checked }) => emit(str(options.action) ?? 'switch', checked)}
    />
  );
