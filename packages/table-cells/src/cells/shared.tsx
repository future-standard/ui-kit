/** @jsxImportSource @future-standard-ui/view */
/**
 * What every standard cell shares: the configuration a screen passes once, small option readers,
 * and the tones cells colour themselves with.
 *
 * Nothing in this package imports a framework. A cell is a function from what it can see (value,
 * row, column options) to a description of its content, written as JSX, which any renderer draws.
 */
import { toViewChild, type ViewChild, type ViewElement } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';

/** Semantic tones shared by status, progress and actions. */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export type CreateTableCellsOptions = {
  /** Default locale for numbers and dates. Falls back to the browser's. */
  locale?: string;
  /** Default time zone for timestamps. */
  timeZone?: string;
  /**
   * Named icons for the `icon` cell and action buttons. Each is a description (JSX in a file that
   * uses the core's JSX), or content that belongs to your renderer: a React node with the React
   * table. With the plain-DOM table use descriptions, because one icon is drawn in many rows.
   */
  icons?: Record<string, unknown>;
  /** Shown for empty values. Default `'—'`. Text, a description, or your renderer's own content. */
  placeholder?: unknown;
  /** Injectable clock for relative timestamps (tests). */
  now?: () => number;
};

/** The configuration, resolved once, in the form cells use. */
export type CellKit = {
  locale: string | undefined;
  timeZone: string | undefined;
  now: () => number;
  placeholder: ViewChild;
  /** The placeholder in its styled wrapper: what a cell returns for an empty value. */
  empty: ViewElement;
  /** A named icon, or `null` when the screen did not supply one. */
  icon: (name: unknown) => ViewChild;
};

export const createCellKit = (config: CreateTableCellsOptions = {}): CellKit => {
  const { locale, timeZone, icons = {}, now = () => Date.now() } = config;
  const placeholder = toViewChild(config.placeholder ?? '—');
  return {
    locale,
    timeZone,
    now,
    placeholder,
    empty: <span class={styles.placeholder}>{placeholder}</span>,
    icon: (name) =>
      typeof name === 'string' && icons[name] !== undefined ? toViewChild(icons[name]) : null,
  };
};

export const str = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;
export const num = (value: unknown): number | undefined =>
  typeof value === 'number' ? value : undefined;
export const bool = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined;
