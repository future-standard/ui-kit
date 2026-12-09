import { compositeViewCell, defaultViewCells, textViewCell } from '@future-standard-ui/table-core';
import type { CellRenderer, CellRenderers } from './context';

/** Default renderer: the value as text, empty for `null` / `undefined`. Defined in the core. */
export const textCell: CellRenderer = textViewCell;

/**
 * Several values from the row in one cell: the "combined column on small screens" case.
 * Schema: `cell: { type: 'composite', options: { parts: [{ accessor, label?, unit? }], separator? } }`.
 * Pair it with `visibleUntil` on this column and `visibleFrom` on the individual columns.
 * Defined in the core.
 */
export const compositeCell: CellRenderer = compositeViewCell;

/**
 * Renderers every table has without registering anything. The richer library (timestamp,
 * status, thumbnail, …) lives in `@future-standard-ui/table-cells`; projects register their own
 * with the same signature.
 */
export const defaultCellRenderers: CellRenderers = defaultViewCells;

/** Look up a renderer, falling back to `text` so an unknown type degrades to readable output. */
export function resolveCellRenderer<TRow>(
  cells: CellRenderers<TRow>,
  type: string
): CellRenderer<TRow> {
  return cells[type] ?? cells.text ?? (textCell as CellRenderer<TRow>);
}
