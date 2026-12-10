import type { ViewCells } from '@future-standard-ui/table-core';
import { actionsCell } from './actions';
import { createCellKit, type ViewCellsConfig } from './shared';
import { statusCell } from './status';
import { thumbnailCell } from './thumbnail';
import { timestampCell } from './timestamp';

export {
  type CellKit,
  type Condition,
  evaluateCondition,
  type Tone,
  type ViewCellsConfig,
} from './shared';
export { parseAspectRatio } from './thumbnail';

/**
 * The standard cells that are already framework-free, configured once. Any renderer can draw what
 * they return. (The remaining cell types move here in Phase 5 of the framework-free core plan.)
 */
export function createViewCells<TRow = unknown>(config: ViewCellsConfig = {}): ViewCells<TRow> {
  const kit = createCellKit(config);
  return {
    status: statusCell<TRow>(kit),
    timestamp: timestampCell<TRow>(kit),
    actions: actionsCell<TRow>(kit),
    thumbnail: thumbnailCell<TRow>(kit),
  };
}
