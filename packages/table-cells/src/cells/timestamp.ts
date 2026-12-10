import { h, type ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { formatDate, formatRelative, formatTime, toDate } from '../format';
import { type CellKit, str } from './shared';

/**
 * A point in time on two lines: a primary line and a secondary line, each one of the time, the
 * date, or how long ago it was ("3 minutes ago").
 *
 * Options: `primary: 'time' | 'date' | 'relative'` (default `'time'`), `secondary: 'relative' |
 * 'none'` (by default the secondary line is the date under a time, the time under a date, and the
 * date under a relative time), `bold`, `locale`, `timeZone`, and `time` / `date`
 * (`Intl.DateTimeFormat` options; give `date` an hour and minute to show both on one line).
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
    const relative = () => formatRelative(date, { locale: format.locale, now: kit.now() });
    const first =
      options.primary === 'date' || options.primary === 'relative' ? options.primary : 'time';
    const primary =
      first === 'relative'
        ? relative()
        : first === 'date'
          ? formatDate(date, format)
          : formatTime(date, format);
    const secondary =
      options.secondary === 'none'
        ? undefined
        : first === 'relative'
          ? formatDate(date, format)
          : options.secondary === 'relative' || options.relative === true
            ? relative()
            : first === 'date'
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
