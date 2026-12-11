/** @jsxImportSource @future-standard-ui/view */
import { resolvePath, type ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { formatNumber, isEmpty } from '../format';
import { bool, type CellKit, num, str, type Tone } from './shared';

type Threshold = { from: number; tone: Tone };

/**
 * A value as a bar, with the number beside it.
 *
 * Options: `max` (default 100) or `maxAccessor` (read the maximum from the row), `thresholds`
 * (`[{ from, tone }]`: the bar takes the tone of the highest threshold reached), `showValue`
 * (default `true`), `valueFormat: 'raw'` with `unit` and `digits` (show the value itself instead
 * of a percentage), `label` (accessible name).
 */
export const progressCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ value, row, options }) => {
    if (isEmpty(value)) return kit.empty;
    const amount = Number(value);
    const maxAccessor = str(options.maxAccessor);
    const max = maxAccessor
      ? Number(resolvePath(row.original, maxAccessor))
      : (num(options.max) ?? 100);
    const ratio = max > 0 ? Math.min(1, Math.max(0, amount / max)) : 0;
    const percent = Math.round(ratio * 100);
    const thresholds = Array.isArray(options.thresholds) ? (options.thresholds as Threshold[]) : [];
    const tone = [...thresholds]
      .sort((a, b) => b.from - a.from)
      .find((threshold) => percent >= threshold.from)?.tone;
    const valueText =
      options.valueFormat === 'raw'
        ? `${formatNumber(amount, { locale: kit.locale, digits: num(options.digits) })}${str(options.unit) ?? '%'}`
        : `${percent}%`;
    return (
      <span class={styles.progress} data-ui='cell-progress' data-tone={tone}>
        <span
          class={styles.progressTrack}
          role='progressbar'
          aria-valuemin='0'
          aria-valuemax='100'
          aria-valuenow={String(percent)}
          aria-label={str(options.label)}
        >
          <span class={styles.progressFill} style={{ width: `${percent}%` }} />
        </span>
        {(bool(options.showValue) ?? true) && <span class={styles.progressValue}>{valueText}</span>}
      </span>
    );
  };
