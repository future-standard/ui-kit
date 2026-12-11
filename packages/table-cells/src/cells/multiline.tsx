/** @jsxImportSource @future-standard-ui/view */
import { resolvePath, type ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { isEmpty } from '../format';
import type { CellKit } from './shared';

type Line = { accessor: string; emphasis?: string; prefix?: string };

/**
 * Several values from the row, stacked on lines of their own.
 *
 * Options: `lines: [{ accessor, emphasis?, prefix? }]`.
 */
export const multilineCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ row, options }) => {
    const lines = Array.isArray(options.lines) ? (options.lines as Line[]) : [];
    return (
      <span class={styles.stack} data-ui='cell-multiline'>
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
