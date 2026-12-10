import { compositeViewCell, textViewCell, type ViewCells } from '@future-standard-ui/table-core';
import { actionsCell } from './actions';
import { booleanCell } from './boolean';
import { iconCell } from './icon';
import { linkCell } from './link';
import { multilineCell } from './multiline';
import { bytesCell, durationCell, numberCell } from './numeric';
import { progressCell } from './progress';
import { type CreateTableCellsOptions, createCellKit } from './shared';
import { statusCell } from './status';
import { switchCell } from './switch';
import { thumbnailCell } from './thumbnail';
import { timestampCell } from './timestamp';
import { truncateCell } from './truncate';

export type { CellKit, CreateTableCellsOptions, Tone } from './shared';
export { parseAspectRatio } from './thumbnail';

/**
 * The standard cells, configured once. Every cell reads its settings from the column's
 * `cell.options` (plain JSON) and reports interactions through `emit`, so the schema stays
 * serialisable and the screen wires behaviour once through `onCellAction`.
 *
 * The same set works with every renderer: pass it as `cells` to the React `DataTable` or to the
 * plain-DOM `mountTable`. Cell types and their options: `docs/components/table/cells.md`.
 */
export const createTableCells = <TRow = unknown>(
  config: CreateTableCellsOptions = {}
): ViewCells<TRow> => {
  const kit = createCellKit(config);
  return {
    text: textViewCell as ViewCells<TRow>[string],
    composite: compositeViewCell as ViewCells<TRow>[string],
    number: numberCell<TRow>(kit),
    bytes: bytesCell<TRow>(kit),
    duration: durationCell<TRow>(kit),
    boolean: booleanCell<TRow>(kit),
    timestamp: timestampCell<TRow>(kit),
    multiline: multilineCell<TRow>(kit),
    status: statusCell<TRow>(kit),
    thumbnail: thumbnailCell<TRow>(kit),
    link: linkCell<TRow>(kit),
    actions: actionsCell<TRow>(kit),
    switch: switchCell<TRow>(kit),
    progress: progressCell<TRow>(kit),
    truncate: truncateCell<TRow>(kit),
    icon: iconCell<TRow>(kit),
  };
};

/** The standard set with default configuration. */
export const standardCells: ViewCells = createTableCells();
