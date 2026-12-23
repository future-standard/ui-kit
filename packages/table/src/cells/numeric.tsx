import styles from '../Cells.module.css';
import type { CellRenderer } from '../context';
import { formatBytes, formatDuration, formatNumber } from '../core';
import { type CellKit, num, str } from './shared';

/**
 * A number in the reader's locale, with an optional unit.
 *
 * Options: `digits`, `unit`, `locale`, `intl` (`Intl.NumberFormat` options).
 */
export const numberCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value, options }) => {
    const text = formatNumber(value, {
      locale: str(options.locale) ?? kit.locale,
      digits: num(options.digits),
      intl: options.intl as Intl.NumberFormatOptions | undefined,
    });
    if (text === undefined) return kit.empty;
    const unit = str(options.unit);
    return (
      <>
        {text}
        {unit && (
          <span data-ui='cell-unit' className={styles.unit}>
            {unit}
          </span>
        )}
      </>
    );
  };

/** A byte count as a readable size ("1.5 GB"). Options: `digits`, `locale`. */
export const bytesCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value, options }) =>
    formatBytes(value, {
      locale: str(options.locale) ?? kit.locale,
      digits: num(options.digits),
    }) ?? kit.empty;

/** A number of seconds as a duration ("1:05:09"). */
export const durationCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value }) =>
    formatDuration(value) ?? kit.empty;
