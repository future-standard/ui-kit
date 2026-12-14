import type { CSSProperties } from 'react';
import styles from '../Cells.module.css';
import type { CellRenderer } from '../context';
import { isEmpty, parseAspectRatio, resolvePath } from '../core';
import { type CellKit, num, str } from './shared';

const DEFAULT_WIDTH = 64;
const DEFAULT_ASPECT_RATIO = 16 / 9;

/**
 * A small image, or a placeholder block of the same size when there is no URL.
 *
 * Options: `width` (px, default 64), `aspectRatio` (`'16/9'` by default; also `'4/3'`, `'1/1'`,
 * `'4:3'` or a number), `height` (px; when given it wins over `aspectRatio`), `altAccessor`.
 */
export const thumbnailCell =
  <TRow = unknown>(_kit: CellKit): CellRenderer<TRow> =>
  ({ value, row, options }) => {
    const width = num(options.width) ?? DEFAULT_WIDTH;
    const ratio = parseAspectRatio(options.aspectRatio) ?? DEFAULT_ASPECT_RATIO;
    const height = num(options.height) ?? Math.round(width / ratio);
    const size = {
      '--table-cell-thumbnail-width': `${width}px`,
      '--table-cell-thumbnail-height': `${height}px`,
    } as CSSProperties;
    if (isEmpty(value)) {
      return <span className={styles.thumbnailPlaceholder} aria-hidden='true' style={size} />;
    }
    const altAccessor = str(options.altAccessor);
    return (
      <img
        className={styles.thumbnail}
        data-ui='cell-thumbnail'
        src={String(value)}
        alt={altAccessor ? String(resolvePath(row.original, altAccessor) ?? '') : ''}
        width={width}
        height={height}
        loading='lazy'
        style={size}
      />
    );
  };
