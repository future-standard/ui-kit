/** @jsxImportSource @future-standard-ui/view */
import { resolvePath, type ViewCell } from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import { fillTemplate, isEmpty } from '../format';
import { type CellKit, str } from './shared';

/**
 * The value as a link. With an `href` template it is a real link; without one it is a button that
 * reports an action, so the screen can navigate through its own router.
 *
 * Options: `href` (template, e.g. `'/cameras/{id}'`), `target`, `action` (default
 * `navigate:<column id>`).
 */
export const linkCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ value, row, column, options, emit }) => {
    if (isEmpty(value)) return kit.empty;
    const label = String(value);
    const template = str(options.href);
    const href = template
      ? fillTemplate(template, (path) => resolvePath(row.original, path))
      : undefined;
    if (href) {
      return (
        <a class={styles.link} data-ui='cell-link' href={href} target={str(options.target)}>
          {label}
        </a>
      );
    }
    return (
      <button
        type='button'
        class={styles.link}
        data-ui='cell-link'
        onClick={() => emit(str(options.action) ?? `navigate:${column.id}`)}
      >
        {label}
      </button>
    );
  };
