import { Fragment } from 'react';
import type { CellRenderer, CellRenderers } from '../context';
import { resolvePath } from '../core';
import styles from '../Table.module.css';

/** Default cell: the value as text, empty for `null` / `undefined`. */
export const textCell: CellRenderer = ({ value }) =>
  value === null || value === undefined ? '' : String(value);

type CompositePart = { accessor: string; label?: string; unit?: string };

/**
 * Several values from the row in one cell: the "combined column on small screens" case.
 * Schema: `cell: { type: 'composite', options: { parts: [{ accessor, label?, unit? }], separator? } }`.
 * Pair it with `visibleUntil` on this column and `visibleFrom` on the individual columns.
 */
export const compositeCell: CellRenderer = ({ row, options }) => {
  const parts = Array.isArray(options.parts) ? (options.parts as CompositePart[]) : [];
  const separator = typeof options.separator === 'string' ? options.separator : undefined;
  return (
    <span data-ui='cell-composite' className={styles.composite}>
      {parts.map((part, index) => {
        const value = resolvePath(row.original, part.accessor);
        return (
          <Fragment key={part.accessor}>
            {index > 0 && separator !== undefined && (
              <span
                data-ui='cell-composite-separator'
                className={styles.compositeSeparator}
                aria-hidden='true'
              >
                {separator}
              </span>
            )}
            <span data-ui='cell-composite-part' className={styles.compositePart}>
              {part.label !== undefined && (
                <span data-ui='cell-composite-label' className={styles.compositeLabel}>
                  {part.label}
                </span>
              )}
              {value === null || value === undefined ? '—' : String(value)}
              {part.unit !== undefined && (
                <span data-ui='cell-unit' className={styles.unit}>
                  {part.unit}
                </span>
              )}
            </span>
          </Fragment>
        );
      })}
    </span>
  );
};

/**
 * Cells every table has without registering anything. The standard set (timestamp, status,
 * thumbnail, …) comes from `createTableCells`; a project registers its own with the same signature.
 */
export const defaultCellRenderers: CellRenderers = {
  text: textCell,
  composite: compositeCell,
};

/** Look up a cell, falling back to `text` so an unknown type degrades to readable output. */
export const resolveCellRenderer = <TRow,>(
  cells: CellRenderers<TRow>,
  type: string
): CellRenderer<TRow> => cells[type] ?? cells.text ?? (textCell as CellRenderer<TRow>);
