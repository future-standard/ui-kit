import { createTableCells } from '@future-standard-ui/table-cells';
import { h, type TableLabels, type ViewChild } from '@future-standard-ui/table-core';
import { mountTable } from '@future-standard-ui/table-dom';
import { type AnyRow, ICON, type Mount } from './scenario';

const json = (value: unknown) => JSON.stringify(value);

function describedIcons(icons: Record<string, string> = {}): Record<string, ViewChild> {
  return Object.fromEntries(
    Object.entries(icons).map(([name, d]) => [
      name,
      h(
        'svg',
        { attrs: { ...ICON, 'aria-hidden': 'true', 'data-icon': name } },
        h('path', { attrs: { d } })
      ),
    ])
  );
}

/** Mount a scenario with the plain-DOM renderer (`mountTable`). No framework is involved. */
export const mountDom: Mount = (scenario, report) => {
  const container = document.createElement('div');
  document.body.append(container);

  const config = scenario.cells || undefined;
  const now = config?.now;
  const standard = config
    ? createTableCells<AnyRow>({
        locale: config.locale,
        timeZone: config.timeZone,
        now: now === undefined ? undefined : () => now,
        icons: describedIcons(scenario.icons),
      })
    : {};

  const mounted = mountTable<AnyRow>(container, {
    schema: scenario.schema,
    data: scenario.data,
    ...scenario.options,
    cells: { ...standard, ...scenario.customCells },
    slots: scenario.slots,
    labels: scenario.labels as Partial<TableLabels> | undefined,
    maxHeight: scenario.maxHeight,
    stickyTop: scenario.stickyTop,
    getRowHints: scenario.hints,
    renderDrawer: scenario.drawer,
    renderGroupHeader: scenario.groupHeader,
    onSortingChange: (value) => report(`sorting ${json(value)}`),
    onRowSelectionChange: (value) => report(`rowSelection ${json(value)}`),
    onExpandedChange: (value) => report(`expanded ${json(value)}`),
    onCollapsedGroupsChange: (value) => report(`collapsedGroups ${json(value)}`),
    onCellAction: (event) =>
      report(
        `cellAction ${event.action} row=${event.row.key} column=${event.column.id}` +
          (event.detail === undefined ? '' : ` detail=${json(event.detail)}`)
      ),
  });

  return {
    container,
    // Nothing to wait for: the DOM renderer redraws synchronously.
    act: (interaction) => interaction(),
    update: (patch) => mounted.update(patch),
    unmount: () => {
      mounted.destroy();
      container.remove();
    },
  };
};
