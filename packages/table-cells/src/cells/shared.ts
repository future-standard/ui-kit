/**
 * What every standard cell shares: the configuration a screen passes once, small option readers,
 * and the JSON-safe conditions action buttons and switches understand.
 *
 * Nothing in `cells/` imports a framework. A cell is a function from what it can see (value, row,
 * column options) to a description of its content, which any renderer can draw.
 */
import { h, type ViewChild, type ViewElement } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';

/** Semantic tones shared by status, progress and actions. */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

// Conditions are defined in the core (the table uses them too, e.g. `features.expandable.when`).
export { type Condition, evaluateCondition } from '@future-standard-ui/table-core';

export type ViewCellsConfig = {
  /** Default locale for numbers and dates. Falls back to the browser's. */
  locale?: string;
  /** Default time zone for timestamps. */
  timeZone?: string;
  /** Named icons for the `icon` cell and action buttons, as descriptions (or renderer content). */
  icons?: Record<string, ViewChild>;
  /** Shown for empty values. Default `'—'`. */
  placeholder?: ViewChild;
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

export function createCellKit(config: ViewCellsConfig = {}): CellKit {
  const { locale, timeZone, icons = {}, placeholder = '—', now = () => Date.now() } = config;
  return {
    locale,
    timeZone,
    now,
    placeholder,
    empty: h('span', { attrs: { class: styles.placeholder } }, placeholder),
    icon: (name) => (typeof name === 'string' && icons[name] !== undefined ? icons[name] : null),
  };
}

export const str = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;
export const num = (value: unknown): number | undefined =>
  typeof value === 'number' ? value : undefined;
export const bool = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined;
