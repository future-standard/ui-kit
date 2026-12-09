import { h, type ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { formatDate, formatRelative, formatTime, toDate } from '../format';
import { type CellKit, str } from './shared';

/**
 * A point in time on two lines: a primary line (time by default) and a secondary line (the date,
 * the time, or "3 minutes ago").
 *
 * Options: `primary: 'time' | 'date'`, `secondary: 'relative' | 'none'`, `bold`, `locale`,
 * `timeZone`, and `time` / `date` (`Intl.DateTimeFormat` options).
 */
export const timestampCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ value, options }) => {
    const date = toDate(value);
    if (!date) return kit.empty;
    const format = {
      locale: str(options.locale) ?? kit.locale,
      timeZone: str(options.timeZone) ?? kit.timeZone,
      time: options.time as Intl.DateTimeFormatOptions | undefined,
      date: options.date as Intl.DateTimeFormatOptions | undefined,
    };
    const dateFirst = options.primary === 'date';
    const primary = dateFirst ? formatDate(date, format) : formatTime(date, format);
    const secondary =
      options.secondary === 'none'
        ? undefined
        : options.secondary === 'relative' || options.relative === true
          ? formatRelative(date, { locale: format.locale, now: kit.now() })
          : dateFirst
            ? formatTime(date, format)
            : formatDate(date, format);
    return h(
      'span',
      { attrs: { class: styles.stack, 'data-ui': 'cell-timestamp' } },
      h(
        'time',
        {
          attrs: {
            datetime: date.toISOString(),
            'data-emphasis': options.bold ? 'high' : undefined,
          },
        },
        primary
      ),
      secondary !== undefined && h('span', null, secondary)
    );
  };
