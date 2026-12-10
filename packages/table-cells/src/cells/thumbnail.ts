import { h, resolvePath, type ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { isEmpty } from '../format';
import { type CellKit, num, str } from './shared';

const DEFAULT_WIDTH = 64;
const DEFAULT_ASPECT_RATIO = 16 / 9;

/**
 * An aspect ratio as a number: `'16/9'`, `'4:3'`, `'1'` or `1.5`. `undefined` when the value is
 * not a usable ratio, so the caller can fall back to the default.
 */
export function parseAspectRatio(value: unknown): number | undefined {
  const positive = (n: number) => (Number.isFinite(n) && n > 0 ? n : undefined);
  if (typeof value === 'number') return positive(value);
  if (typeof value !== 'string') return undefined;
  const pair = /^\s*(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)\s*$/.exec(value);
  if (pair) {
    const width = positive(Number(pair[1]));
    const height = positive(Number(pair[2]));
    return width && height ? width / height : undefined;
  }
  return positive(Number(value));
}

/**
 * A small image, or a placeholder block of the same size when there is no URL.
 *
 * Options: `width` (px, default 64), `aspectRatio` (`'16/9'` by default; also `'4/3'`, `'1/1'`,
 * `'4:3'` or a number), `height` (px; when given it wins over `aspectRatio`), `altAccessor`.
 */
export const thumbnailCell =
  <TRow = unknown>(_kit: CellKit): ViewCell<TRow> =>
  ({ value, row, options }) => {
    const width = num(options.width) ?? DEFAULT_WIDTH;
    const ratio = parseAspectRatio(options.aspectRatio) ?? DEFAULT_ASPECT_RATIO;
    const height = num(options.height) ?? Math.round(width / ratio);
    const size = { '--_width': `${width}px`, '--_height': `${height}px` };

    if (isEmpty(value)) {
      return h('span', {
        attrs: { class: styles.thumbnailPlaceholder, 'aria-hidden': 'true' },
        style: size,
      });
    }
    const altAccessor = str(options.altAccessor);
    return h('img', {
      attrs: {
        class: styles.thumbnail,
        'data-ui': 'cell-thumbnail',
        src: String(value),
        alt: altAccessor ? String(resolvePath(row.original, altAccessor) ?? '') : '',
        width: String(width),
        height: String(height),
        loading: 'lazy',
      },
      style: size,
    });
  };
