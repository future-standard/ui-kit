import styles from '../Cells.module.css';
import type { CellRenderer } from '../context';
import { isEmpty, resolvePath } from '../core';
import type { CellKit } from './shared';

type Line = { accessor: string; emphasis?: string; prefix?: string };

/**
 * Several values from the row, stacked on lines of their own.
 *
 * Options: `lines: [{ accessor, emphasis?, prefix? }]`.
 */
export const multilineCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ row, options }) => {
    const lines = Array.isArray(options.lines) ? (options.lines as Line[]) : [];
    return (
      <span className={styles.stack} data-ui='cell-multiline'>
        {lines.map((line) => {
          const value = resolvePath(row.original, line.accessor);
          return (
            <span key={line.accessor} data-emphasis={line.emphasis}>
              {line.prefix}
              {isEmpty(value) ? kit.placeholder : String(value)}
            </span>
          );
        })}
      </span>
    );
  };
