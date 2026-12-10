import {
  type Condition,
  evaluateCondition,
  h,
  type ViewCell,
} from '@future-standard-ui/table-core';
import styles from '../Cells.module.css';
import type { CellKit } from './shared';

type ActionSpec = {
  id: string;
  label: string;
  icon?: string;
  design?: 'default' | 'danger';
  /** Hide the label visually and expose it as the accessible name. */
  iconOnly?: boolean;
  enabledWhen?: Condition;
  visibleWhen?: Condition;
};

/**
 * A cluster of action buttons. Each click is reported to the screen as its action id through
 * `onCellAction`; the cell itself does nothing else.
 *
 * Options: `actions: [{ id, label, icon?, design?, iconOnly?, enabledWhen?, visibleWhen? }]`.
 */
export const actionsCell =
  <TRow = unknown>(kit: CellKit): ViewCell<TRow> =>
  ({ row, options, emit }) => {
    const specs = Array.isArray(options.actions) ? (options.actions as ActionSpec[]) : [];
    return h(
      'span',
      { attrs: { class: styles.actions, 'data-ui': 'cell-actions' } },
      specs
        .filter((spec) => evaluateCondition(spec.visibleWhen, row.original))
        .map((spec) => {
          const glyph = kit.icon(spec.icon);
          return h(
            'button',
            {
              key: spec.id,
              attrs: {
                type: 'button',
                class: styles.action,
                'data-action': spec.id,
                'data-design': spec.design,
                'aria-label': spec.iconOnly ? spec.label : undefined,
                title: spec.iconOnly ? spec.label : undefined,
              },
              props: { disabled: !evaluateCondition(spec.enabledWhen, row.original) },
              on: { click: () => emit(spec.id) },
            },
            glyph !== null && h('span', { attrs: { class: styles.actionIcon } }, glyph),
            !spec.iconOnly && spec.label
          );
        })
    );
  };
