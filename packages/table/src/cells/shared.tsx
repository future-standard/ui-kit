/**
 * What every standard cell shares: the settings a screen passes once, small option readers, and
 * the tones cells colour themselves with.
 */
import type { ReactElement, ReactNode } from 'react';
import styles from '../Cells.module.css';

/** Semantic tones shared by status, progress and actions. */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export type CreateTableCellsOptions = {
  /** Default locale for numbers and dates. Falls back to the browser's. */
  locale?: string;
  /** Default time zone for timestamps. */
  timeZone?: string;
  /** Named icons for the `icon` cell and action buttons. */
  icons?: Record<string, ReactNode>;
  /** Shown for empty values. Default `'—'`. */
  placeholder?: ReactNode;
  /** Injectable clock for relative timestamps (tests). */
  now?: () => number;
};

/** The settings, resolved once, in the form cells use. */
export type CellKit = {
  locale: string | undefined;
  timeZone: string | undefined;
  now: () => number;
  placeholder: ReactNode;
  /** The placeholder in its styled wrapper: what a cell returns for an empty value. */
  empty: ReactElement;
  /** A named icon, or `null` when the screen did not supply one. */
  icon: (name: unknown) => ReactNode;
};

export const createCellKit = (config: CreateTableCellsOptions = {}): CellKit => {
  const { locale, timeZone, icons = {}, now = () => Date.now() } = config;
  const placeholder = config.placeholder ?? '—';
  return {
    locale,
    timeZone,
    now,
    placeholder,
    empty: (
      <span data-ui='cell-placeholder' className={styles.placeholder}>
        {placeholder}
      </span>
    ),
    icon: (name) => (typeof name === 'string' && icons[name] !== undefined ? icons[name] : null),
  };
};

export const str = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;
export const num = (value: unknown): number | undefined =>
  typeof value === 'number' ? value : undefined;
export const bool = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined;
