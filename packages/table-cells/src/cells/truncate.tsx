/** @jsxImportSource @future-standard-ui/view */
import type { ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { isEmpty } from '../format';
import { type CellKit, str } from './shared';

/**
 * Long text on one line, cut with an ellipsis; the full text is the tooltip.
 *
 * Options: `maxWidth` (any CSS length).
 */
export const truncateCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ value, options }) => {
    if (isEmpty(value)) return kit.empty;
    const text = String(value);
    const maxWidth = str(options.maxWidth);
    return (
      <span
        class={styles.truncate}
        data-ui='cell-truncate'
        title={text}
        style={maxWidth ? { '--_max-width': maxWidth } : undefined}
      >
        {text}
      </span>
    );
  };
