/** @jsxImportSource @future-standard-ui/table-core */
import type { ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { isEmpty } from '../format';
import type { CellKit, Tone } from './shared';

/**
 * A status as a coloured dot (default) or badge with a label.
 *
 * Options: `tones` (value → tone), `labels` (value → display text), `variant: 'dot' | 'badge'`.
 */
export const statusCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ value, options }) => {
    if (isEmpty(value)) return kit.empty;
    const key = String(value);
    const tones = (options.tones as Record<string, Tone> | undefined) ?? {};
    const labels = (options.labels as Record<string, string> | undefined) ?? {};
    return (
      <span
        class={styles.status}
        data-ui='cell-status'
        data-tone={tones[key] ?? 'neutral'}
        data-variant={options.variant === 'badge' ? 'badge' : 'dot'}
      >
        <span class={styles.statusDot} aria-hidden='true' />
        <span class={styles.statusLabel}>{labels[key] ?? key}</span>
      </span>
    );
  };
