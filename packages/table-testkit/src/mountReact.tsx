import {
  type CellRenderers,
  DataTable,
  type TableLabels,
  type TableRow,
} from '@future-standard-ui/table';
import { createTableCells } from '@future-standard-ui/table-cells';
import type { TableOptions } from '@future-standard-ui/table-core';
import { act, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { type AnyRow, ICON, type Mount, type ScenarioOptions } from './scenario';

const json = (value: unknown) => JSON.stringify(value);

function reactIcons(icons: Record<string, string> = {}): Record<string, ReactNode> {
  return Object.fromEntries(
    Object.entries(icons).map(([name, d]) => [
      name,
      <svg
        key={name}
        width={ICON.width}
        height={ICON.height}
        viewBox={ICON.viewBox}
        fill={ICON.fill}
        stroke={ICON.stroke}
        aria-hidden='true'
        data-icon={name}
      >
        <path d={d} />
      </svg>,
    ])
  );
}

/** Mount a scenario with the React renderer (`DataTable`). */
export const mountReact: Mount = (scenario, report) => {
  const config = scenario.cells || undefined;
  const now = config?.now;
  const standard = config
    ? createTableCells<AnyRow>({
        locale: config.locale,
        timeZone: config.timeZone,
        now: now === undefined ? undefined : () => now,
        icons: reactIcons(scenario.icons),
      })
    : {};
  const custom: CellRenderers<AnyRow> = Object.fromEntries(
    Object.entries(scenario.customCells ?? {}).map(([type, render]) => [
      type,
      ({ value, row }) => render({ value, row }),
    ])
  );
  const cells: CellRenderers<AnyRow> = { ...standard, ...custom };
  const { drawer, groupHeader, hints } = scenario;

  let options: Pick<TableOptions<AnyRow>, 'data'> & ScenarioOptions<AnyRow> = {
    ...scenario.options,
    data: scenario.data,
  };

  const element = () => (
    <DataTable<AnyRow>
      schema={scenario.schema}
      {...options}
      cells={cells}
      slots={scenario.slots}
      labels={scenario.labels as Partial<TableLabels> | undefined}
      maxHeight={scenario.maxHeight}
      stickyTop={scenario.stickyTop}
      getRowHints={hints}
      renderDrawer={drawer ? (row: TableRow<AnyRow>) => drawer(row) : undefined}
      renderGroupHeader={groupHeader}
      onSortingChange={(value) => report(`sorting ${json(value)}`)}
      onRowSelectionChange={(value) => report(`rowSelection ${json(value)}`)}
      onExpandedChange={(value) => report(`expanded ${json(value)}`)}
      onCollapsedGroupsChange={(value) => report(`collapsedGroups ${json(value)}`)}
      onCellAction={(event) =>
        report(
          `cellAction ${event.action} row=${event.row.key} column=${event.column.id}` +
            (event.detail === undefined ? '' : ` detail=${json(event.detail)}`)
        )
      }
    />
  );

  const rendered = render(element());
  return {
    container: rendered.container,
    act: (interaction) => act(interaction),
    update: (patch) => {
      options = { ...options, ...patch };
      rendered.rerender(element());
    },
    unmount: rendered.unmount,
  };
};
