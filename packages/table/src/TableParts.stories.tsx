import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import type { TableOptions } from './core';
import { SiteSections } from './examples/SiteSections';
import source from './examples/SiteSections.tsx?raw';
import { type Device, devices, reports } from './stories.shared';

/**
 * The parts `DataTable` is made of, for a structure it does not offer. `useTable` holds the
 * table's state and you arrange the parts: `Table.Root`, `Table.Scroll`, `Table.Element`,
 * `Table.Head`, `Table.HeaderCell`, `Table.Body`, `Table.Row`, `Table.Cell`, `Table.GroupRow`,
 * `Table.Drawer` and `Table.Status`.
 *
 * The schema still says what the columns and cells are. What you write yourself is the
 * arrangement. The example is a component of its own (`examples/SiteSections.tsx`), because a
 * story holds only settings; the code under it is that file.
 */
const meta = preview.meta({
  // Under Table in the sidebar.
  title: 'Components/Table/Parts',
  component: SiteSections as ComponentType<TableOptions<Device>>,
  args: { onSortingChange: fn() },
  parameters: {
    layout: 'fullscreen',
    report: reports,
    kit: {
      imports: "import { Table, useTable } from '@future-standard-ui/table';",
      // The page is about the example: its code is the point, and its settings are not props
      // of the parts.
      example: true,
      guides: {
        'Guide: composing your own structure, and what each part draws': 'guides-table--docs',
        'DOM contract: the parts and attributes to style against':
          'guides-table-dom-contract--docs',
      },
    },
    snippet: { code: source },
  },
});

/** One header, and a body for each site. Sorting still works: the header is the usual one. */
export const Default = meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', sortable: true, emphasis: 'high' },
        { id: 'status', header: 'Status' },
        { id: 'ingress', header: 'In', align: 'end', sortable: true },
        { id: 'egress', header: 'Out', align: 'end', sortable: true },
      ],
    },
    data: devices,
    clientSorting: true,
  },
});
