/**
 * Table schema — the JSON-serialisable description of a table.
 *
 * Everything in here must survive `JSON.stringify` / `JSON.parse`: string accessors instead of
 * functions, cell *type names* instead of renderers, CSS lengths as strings. Anything that needs a
 * function (custom renderers, custom accessors, comparators) is supplied at runtime through
 * `TableOptions`, never through the schema. This keeps one artefact that designers, agents, saved
 * views and Figma can all produce or consume.
 */

import { type Condition, evaluateCondition } from './conditions';

/** Named container-width breakpoints, smallest to largest. Values are defined by the CSS module. */
export const BREAKPOINTS = ['sm', 'md', 'lg', 'xl'] as const;
export type Breakpoint = (typeof BREAKPOINTS)[number];

/** Horizontal alignment of header and cell content. Logical, so RTL is free. */
export const ALIGNMENTS = ['start', 'center', 'end'] as const;
export type Align = (typeof ALIGNMENTS)[number];

/** Visual weight of a column's content. Replaces the old `cellStyle` importance scale. */
export const EMPHASES = ['low', 'normal', 'high'] as const;
export type Emphasis = (typeof EMPHASES)[number];

/** Row height scale. */
export const DENSITIES = ['compact', 'normal', 'comfortable'] as const;
export type Density = (typeof DENSITIES)[number];

/**
 * How the table sits on the page. `open` (default): no container or surface of its own, the page
 * shows through and rows are separated by hairlines. `boxed`: a bordered box with its own surface.
 */
export const APPEARANCES = ['open', 'boxed'] as const;
export type Appearance = (typeof APPEARANCES)[number];

/** Side a column is locked to while the rest scroll horizontally. */
export const PIN_SIDES = ['start', 'end'] as const;
export type PinSide = (typeof PIN_SIDES)[number];

/**
 * How a cell renders its value. `type` is looked up in the renderer registry supplied at runtime
 * (`text`, `number`, `timestamp`, `status`, … or any project-registered name). `options` is passed
 * to that renderer untouched.
 */
export type CellSchema = {
  type: string;
  options?: Record<string, unknown>;
};

export type ColumnSchema = {
  /** Unique within the table. Used for state (sorting, visibility, pinning) and as the default accessor. */
  id: string;
  /** Display text, already translated by the consumer. */
  header: string;
  /**
   * Dot path into the row object (`'camera.displayName'`, `'tags.0'`). Defaults to `id`.
   * Runtime accessor functions can override this per column via `TableOptions.accessors`.
   */
  accessor?: string;
  /** Defaults to `{ type: 'text' }`. */
  cell?: CellSchema;
  /** Header becomes clickable and emits sorting changes. */
  sortable?: boolean;
  align?: Align;
  emphasis?: Emphasis;
  /** CSS length, e.g. `'200px'`, `'20%'`, `'12rem'`. Applied to the header cell; the scroll container absorbs overflow. */
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  /** Lock this column to the start or end edge while the body scrolls horizontally. */
  pin?: PinSide;
  /** Only render at this container breakpoint and above. */
  visibleFrom?: Breakpoint;
  /** Only render below this container breakpoint (exclusive). Pairs with `visibleFrom` on a sibling column for "combined on small" layouts. */
  visibleUntil?: Breakpoint;
  /** Header group title. Adjacent columns with the same title are merged into one group header. */
  group?: string;
  /**
   * Whether this column draws the line under its row, and under its header. Left out, the table
   * decides: in the open appearance the line starts at the first text column, so the pictures
   * before it (`thumbnail` and `icon` cells) draw none. `true` or `false` overrides that.
   */
  divider?: boolean;
};

export type GroupingSchema = {
  /** Column id whose value groups adjacent rows into sections. */
  by: string;
  /** Sections can be folded. */
  collapsible?: boolean;
  /**
   * Each group's header stays in view while its rows scroll. It rests under the column header
   * when that is sticky too (`stickyHeader`), and at the top otherwise.
   */
  stickyGroupHeader?: boolean;
};

/** Below this container breakpoint each row renders as a stacked card (mobile layout). */
export type StackedSchema = {
  below: Breakpoint;
};

/** Which rows can open a drawer. Without `when`, every row can. */
export type ExpandableSchema = {
  /**
   * Rows that pass can expand. Every row still shows the toggle so the column stays aligned; on
   * rows that fail it is disabled and drawn ghosted.
   */
  when?: Condition;
};

export type TableFeatures = {
  /** Rows can be selected: a checkbox on every row, and one in the header for all of them. */
  selection?: boolean;
  /**
   * Below a container breakpoint each row becomes a card, rather than the columns squeezing. On
   * by default, below `md` (`DEFAULT_STACKED`). `false` keeps rows at every width; `{ below }`
   * picks the breakpoint.
   */
  stacked?: boolean | StackedSchema;
  /** Rows can open a drawer beneath them: `true` for every row, or `{ when }` for some. */
  expandable?: boolean | ExpandableSchema;
  /**
   * The column header stays in view while the rows scroll: at the top of the screen, or at the
   * top of the table when the table has a height of its own (`maxHeight`).
   */
  stickyHeader?: boolean;
  zebra?: boolean;
  density?: Density;
  /** `open` (default) or `boxed`. */
  appearance?: Appearance;
  grouping?: GroupingSchema;
};

export type TableSchema = {
  /** Stable identifier, useful for persistence and saved views. */
  id?: string;
  /** Dot path to a value that uniquely identifies a row. Selection and expansion are keyed by it. */
  rowKey: string;
  columns: ColumnSchema[];
  features?: TableFeatures;
};

/** The cell schema applied when a column declares none. */
export const DEFAULT_CELL: CellSchema = { type: 'text' };

export const DEFAULT_FEATURES: Required<Omit<TableFeatures, 'grouping' | 'stacked'>> = {
  selection: false,
  expandable: false,
  stickyHeader: false,
  zebra: false,
  density: 'normal',
  appearance: 'open',
};

/** Where rows become cards when a schema does not say. */
export const DEFAULT_STACKED: StackedSchema = { below: 'md' };

/** The breakpoint below which rows become cards, or `undefined` when a schema switches it off. */
export const resolveStacked = (schema: TableSchema): StackedSchema | undefined => {
  const stacked = schema.features?.stacked;
  if (stacked === false) return undefined;
  if (stacked === undefined || stacked === true) return DEFAULT_STACKED;
  return stacked;
};

/** Feature flags with defaults applied. */
export const resolveFeatures = (schema: TableSchema): TableFeatures & typeof DEFAULT_FEATURES => ({
  ...DEFAULT_FEATURES,
  ...schema.features,
});

/** Whether a row may open its drawer under this schema. */
export const canRowExpand = (schema: TableSchema, row: unknown): boolean => {
  const expandable = schema.features?.expandable;
  if (!expandable) return false;
  return expandable === true ? true : evaluateCondition(expandable.when, row);
};
