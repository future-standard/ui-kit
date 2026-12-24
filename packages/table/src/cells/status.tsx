import styles from '../Cells.module.css';
import type { CellRenderer } from '../context';
import { isEmpty } from '../core';
import type { CellKit, Tone } from './shared';

/**
 * A status as a coloured dot (default) or badge with a label.
 *
 * Options: `tones` (value → tone), `labels` (value → display text), `variant: 'dot' | 'badge'`.
 */
export const statusCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value, options }) => {
    if (isEmpty(value)) return kit.empty;
    const key = String(value);
    const tones = (options.tones as Record<string, Tone> | undefined) ?? {};
    const labels = (options.labels as Record<string, string> | undefined) ?? {};
    return (
      <span
        className={styles.status}
        data-ui='cell-status'
        data-tone={tones[key] ?? 'neutral'}
        data-variant={options.variant === 'badge' ? 'badge' : 'dot'}
      >
        <span data-ui='cell-status-dot' className={styles.statusDot} aria-hidden='true' />
        <span data-ui='cell-status-label' className={styles.statusLabel}>
          {labels[key] ?? key}
        </span>
      </span>
    );
  };
