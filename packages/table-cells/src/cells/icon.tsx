/** @jsxImportSource @future-standard-ui/view */
import type { ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { isEmpty } from '../format';
import type { CellKit } from './shared';

/**
 * The value as a named icon from the set the screen supplied, with the value as its tooltip. An
 * unknown name is shown as text, so a missing icon is visible rather than blank.
 *
 * Options: `icons` (value → icon name), `labels` (value → tooltip text).
 */
export const iconCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ value, options }) => {
    if (isEmpty(value)) return kit.empty;
    const name = String(value);
    const names = (options.icons as Record<string, string> | undefined) ?? {};
    const labels = (options.labels as Record<string, string> | undefined) ?? {};
    return (
      <span class={styles.icon} data-ui='cell-icon' data-icon={name} title={labels[name] ?? name}>
        {kit.icon(names[name] ?? name) ?? <span class={styles.placeholder}>{name}</span>}
      </span>
    );
  };
