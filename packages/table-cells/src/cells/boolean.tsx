/** @jsxImportSource @future-standard-ui/view */
import type { ViewCell } from '@future-standard-ui/table-core';
import { type CellKit, str } from './shared';

/** A true / false value as text. Options: `yes` (default `'Yes'`), `no` (default: the placeholder). */
export const booleanCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ value, options }) =>
    value ? (str(options.yes) ?? 'Yes') : (str(options.no) ?? kit.empty);
