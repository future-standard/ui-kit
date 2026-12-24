import type { CellRenderer } from '../context';
import { type CellKit, str } from './shared';

/** A true / false value as text. Options: `yes` (default `'Yes'`), `no` (default: the placeholder). */
export const booleanCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value, options }) =>
    value ? (str(options.yes) ?? 'Yes') : (str(options.no) ?? kit.empty);
