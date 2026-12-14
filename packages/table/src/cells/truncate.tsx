import type { CSSProperties } from 'react';
import styles from '../Cells.module.css';
import type { CellRenderer } from '../context';
import { isEmpty } from '../core';
import { type CellKit, str } from './shared';

/**
 * Long text on one line, cut with an ellipsis; the full text is the tooltip.
 *
 * Options: `maxWidth` (any CSS length).
 */
export const truncateCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value, options }) => {
    if (isEmpty(value)) return kit.empty;
    const text = String(value);
    const maxWidth = str(options.maxWidth);
    return (
      <span
        className={styles.truncate}
        data-ui='cell-truncate'
        title={text}
        style={
          maxWidth ? ({ '--table-cell-truncate-max-width': maxWidth } as CSSProperties) : undefined
        }
      >
        {text}
      </span>
    );
  };
