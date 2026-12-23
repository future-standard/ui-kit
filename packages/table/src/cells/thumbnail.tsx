import { type CSSProperties, type ReactNode, useState } from 'react';
import styles from '../Cells.module.css';
import type { CellRenderer } from '../context';
import { isEmpty, resolvePath, thumbnailSize } from '../core';
import { type CellKit, str } from './shared';

type PictureProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  size: CSSProperties;
  /** What takes the picture's place when it cannot be loaded. */
  fallback: ReactNode;
};

/**
 * The picture, until it fails to load: then the fallback, at the same size. Which picture failed
 * is kept rather than a flag, so a row whose URL changes tries its new picture.
 */
const Picture = ({ src, alt, width, height, size, fallback }: PictureProps) => {
  const [failed, setFailed] = useState<string | null>(null);
  if (failed === src) return fallback;
  return (
    <img
      className={styles.thumbnail}
      data-ui='cell-thumbnail'
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading='lazy'
      style={size}
      onError={() => setFailed(src)}
    />
  );
};

/**
 * A small image. When there is no URL, or the picture cannot be loaded, a block of the same size
 * takes its place, with the screen's `no-image` icon in it when one was supplied.
 *
 * Options: `width` (px, default 64), `aspectRatio` (`'16/9'` by default; also `'4/3'`, `'1/1'`,
 * `'4:3'` or a number), `height` (px; when given it wins over `aspectRatio`), `altAccessor`.
 */
export const thumbnailCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value, row, options }) => {
    const { width, height } = thumbnailSize(options);
    const size = {
      '--_thumbnail-width': `${width}px`,
      '--_thumbnail-height': `${height}px`,
    } as CSSProperties;
    const altAccessor = str(options.altAccessor);
    const alt = altAccessor ? String(resolvePath(row.original, altAccessor) ?? '') : '';
    // A picture that did not load keeps its description; an empty value has none to keep.
    const placeholder = (label: string) => (
      <span
        data-ui='cell-thumbnail-placeholder'
        className={styles.thumbnailPlaceholder}
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' })}
        style={size}
      >
        {kit.icon('no-image')}
      </span>
    );
    if (isEmpty(value)) return placeholder('');
    return (
      <Picture
        src={String(value)}
        alt={alt}
        width={width}
        height={height}
        size={size}
        fallback={placeholder(alt)}
      />
    );
  };
