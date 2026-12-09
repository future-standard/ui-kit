/**
 * What every standard cell shares: the configuration a screen passes once, small option readers,
 * and the JSON-safe conditions action buttons and switches understand.
 *
 * Nothing in `cells/` imports a framework. A cell is a function from what it can see (value, row,
 * column options) to a description of its content, which any renderer can draw.
 */
import { h, resolvePath, type ViewChild, type ViewElement } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';

/** Semantic tones shared by status, progress and actions. */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/**
 * A JSON-safe condition evaluated against the row: `{ accessor, equals }`, `{ accessor, in: [] }`,
 * `{ accessor, not }`, or `{ accessor, truthy: true }`.
 */
export type Condition = {
  accessor: string;
  equals?: unknown;
  not?: unknown;
  in?: unknown[];
  truthy?: boolean;
};

export function evaluateCondition(condition: Condition | undefined, row: unknown): boolean {
  if (!condition) return true;
  const value = resolvePath(row, condition.accessor);
  if (condition.truthy !== undefined) return Boolean(value) === condition.truthy;
  if (condition.equals !== undefined) return value === condition.equals;
  if (condition.not !== undefined) return value !== condition.not;
  if (condition.in !== undefined) return condition.in.includes(value);
  return Boolean(value);
}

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
