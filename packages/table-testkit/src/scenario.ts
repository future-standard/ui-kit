import type { Row, RowGroup, TableOptions, TableSchema } from '@future-standard-ui/table-core';

/**
 * A renderer-neutral description of a table and things to do to it. Every renderer mounts the same
 * scenario; the transcript of what it draws and reports must match the recorded baseline.
 *
 * Only plain data and string-returning callbacks are allowed, so no scenario can depend on a
 * framework.
 */
export type Scenario<TRow = Record<string, unknown>> = {
  id: string;
  /** What this scenario is here to pin down. Printed at the top of the baseline. */
  covers: string;
  schema: TableSchema;
  data: TRow[];
  options?: ScenarioOptions<TRow>;
  slots?: { loading?: string; empty?: string; error?: string };
  labels?: {
    selectAll?: string;
    selectRow?: (row: Row<TRow>) => string;
    expandRow?: string;
    collapseRow?: string;
    expandColumn?: string;
  };
  maxHeight?: string;
  stickyTop?: string;
  /** Per-row `tone` / `state` hints. */
  hints?: (row: Row<TRow>) => { tone?: string; state?: string } | undefined;
  /** Text content of an expanded row's drawer. */
  drawer?: (row: Row<TRow>) => string;
  /** Text content of a group header. */
  groupHeader?: (group: RowGroup<TRow>) => string;
  /** Standard cells configuration, or `false` to mount with the built-in cells only. */
  cells?: { locale?: string; timeZone?: string; now?: number } | false;
  /** Named icons as a single SVG path each; adapters build the element their renderer needs. */
  icons?: Record<string, string>;
  /** Project-registered cell types that return text. */
  customCells?: Record<string, (context: { value: unknown; row: Row<TRow> }) => string>;
  steps?: Step<TRow>[];
};

export type ScenarioOptions<TRow> = Partial<
  Pick<
    TableOptions<TRow>,
    | 'state'
    | 'initialState'
    | 'status'
    | 'layout'
    | 'clientSorting'
    | 'multiSort'
    | 'allowSortClear'
  >
>;

export type Step<TRow = Record<string, unknown>> =
  | {
      /** Click the `nth` (default first) element matching `target`. */
      click: string;
      nth?: number;
      label: string;
    }
  | {
      /** Push new options, as a screen would after a fetch or a controlled state change. */
      update: Partial<Pick<TableOptions<TRow>, 'data' | 'state' | 'status' | 'layout'>>;
      label: string;
    };

/** The row type once a scenario is in the shared list. */
export type AnyRow = Record<string, unknown>;

export type UpdatePatch = Partial<
  Pick<TableOptions<AnyRow>, 'data' | 'state' | 'status' | 'layout'>
>;

/** What an adapter hands back after mounting a scenario with its renderer. */
export type Mounted = {
  container: HTMLElement;
  /** Run an interaction and wait for the renderer to settle. */
  act: (interaction: () => void) => void;
  update: (patch: UpdatePatch) => void;
  unmount: () => void;
};

/** Mount a scenario with one renderer. `report` records every callback the table fires. */
export type Mount = (scenario: Scenario, report: (event: string) => void) => Mounted;

/** Keep the row type while authoring; erase it for the shared list. */
export function defineScenario<TRow>(scenario: Scenario<TRow>): Scenario {
  return scenario as unknown as Scenario;
}

/**
 * The icon markup every adapter must produce for a named icon: an `<svg>` with these attributes,
 * `aria-hidden="true"`, `data-icon="<name>"`, and one `<path d>`.
 */
export const ICON = {
  width: '16',
  height: '16',
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
} as const;
