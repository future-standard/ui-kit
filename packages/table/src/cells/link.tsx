import styles from '../Cells.module.css';
import type { CellRenderer } from '../context';
import { fillTemplate, isEmpty, resolvePath } from '../core';
import { type CellKit, str } from './shared';

/**
 * The value as a link. With an `href` template it is a real link; without one it is a button that
 * reports an action, so the screen can navigate through its own router.
 *
 * Options: `href` (template, e.g. `'/cameras/{id}'`), `target`, `action` (default
 * `navigate:<column id>`).
 */
export const linkCell =
  <TRow = unknown>(kit: CellKit): CellRenderer<TRow> =>
  ({ value, row, column, options, emit }) => {
    if (isEmpty(value)) return kit.empty;
    const label = String(value);
    const template = str(options.href);
    const href = template
      ? fillTemplate(template, (path) => resolvePath(row.original, path))
      : undefined;
    if (href) {
      return (
        <a className={styles.link} data-ui='cell-link' href={href} target={str(options.target)}>
          {label}
        </a>
      );
    }
    return (
      <button
        type='button'
        className={styles.link}
        data-ui='cell-link'
        onClick={() => emit(str(options.action) ?? `navigate:${column.id}`)}
      >
        {label}
      </button>
    );
  };
