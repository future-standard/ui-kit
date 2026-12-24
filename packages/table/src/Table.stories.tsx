import type { Each, Respond } from '../../../.storybook/drawStory';
import preview from '../../../.storybook/preview';
import { steps } from '../../../.storybook/recording';
import {
  type Appearance,
  DEFAULT_FEATURES,
  type Density,
  PARTS,
  type Row,
  type RowGroup,
  sortRows,
  type TableSchema,
} from './core';
import { DataTable, type DataTableProps } from './DataTable';
import {
  callbacks,
  type Device,
  devices,
  manyDevices,
  part,
  reports,
  twoDevices,
} from './stories.shared';

type Props = DataTableProps<Device>;

/**
 * The switches on `Default`. Each one is an entry of `schema.features`, offered as a control so a
 * reader can turn a feature on and watch the schema under the example change.
 */
type Switches = {
  appearance?: Appearance;
  density?: Density;
  zebra?: boolean;
  selection?: boolean;
  expandable?: boolean;
  grouping?: boolean;
  stacked?: boolean;
};

const SWITCHES = [
  'appearance',
  'density',
  'zebra',
  'selection',
  'expandable',
  'grouping',
  'stacked',
];

/** What each switch is when a schema does not mention it: `stacked` is the one that starts on. */
const SWITCH_DEFAULTS: Record<string, unknown> = { ...DEFAULT_FEATURES, stacked: true };

/** A story's settings as the table's props: the switches that are on become schema features. */
const toProps = ({
  appearance,
  density,
  zebra,
  selection,
  expandable,
  grouping,
  stacked,
  ...props
}: Props & Switches): Props => {
  const asked: Record<string, unknown> = {
    appearance,
    density,
    zebra,
    selection,
    expandable,
    grouping: grouping ? { by: 'site', collapsible: true } : undefined,
    stacked,
  };
  // Only what is switched on and is not the default anyway, so the schema shown stays short.
  const on = Object.entries(asked).filter(
    ([name, value]) => value !== undefined && value !== (SWITCH_DEFAULTS[name] ?? false)
  );
  if (on.length === 0) return props;
  const { columns, ...schema } = props.schema;
  const features = { ...schema.features, ...Object.fromEntries(on) };
  // Features before columns, as a schema is usually written.
  return { ...props, schema: { ...schema, features, columns } };
};

/** What an open row shows. Text here; a React screen can return any node. */
const deviceDetails = (row: Row<Device>) =>
  `Firmware ${row.original.meta.firmware}, last seen ${row.original.meta.seen ?? 'never'}`;

/** A row can be given a tone or a state instead of styling its cells. */
const rowHints = (row: Row<Device>) =>
  row.original.status === 'offline' ? ({ tone: 'danger', state: 'disabled' } as const) : undefined;

/**
 * The table's examples and its tested scenarios. A story is only its settings: Storybook draws
 * it, records what it drew, and writes the code shown under it (see `.storybook/`).
 *
 * The sidebar lists the Docs page, `Default` (where a control switches each feature on) and one
 * story for each thing a switch cannot show: pinned columns, rows that open, headers that stick,
 * the loading, empty and error states, what changes with width, and sorting by a server. The stories tagged
 * `test-only` are scripted scenarios kept for the tests; the sidebar's filter shows them.
 */
const meta = preview.meta({
  title: 'Components/Table',
  // The controls add the feature switches to the table's own props.
  component: DataTable as (props: Props & Switches) => ReturnType<typeof DataTable>,
  args: callbacks(),
  argTypes: {
    appearance: {
      control: 'inline-radio',
      options: ['open', 'boxed'],
      description: '`schema.features.appearance`: on the page, or in a box of its own.',
      table: { category: 'schema.features' },
    },
    density: {
      control: 'inline-radio',
      options: ['compact', 'normal', 'comfortable'],
      description: '`schema.features.density`: the height of a row.',
      table: { category: 'schema.features' },
    },
    zebra: {
      control: 'boolean',
      description: '`schema.features.zebra`: every other row is tinted.',
      table: { category: 'schema.features' },
    },
    selection: {
      control: 'boolean',
      description: '`schema.features.selection`: rows can be selected, with a checkbox on each.',
      table: { category: 'schema.features' },
    },
    expandable: {
      control: 'boolean',
      description: '`schema.features.expandable`: a row opens a drawer (`renderDrawer`).',
      table: { category: 'schema.features' },
    },
    grouping: {
      control: 'boolean',
      description: '`schema.features.grouping`: rows sit in sections, here by site.',
      table: { category: 'schema.features' },
    },
    stacked: {
      control: 'boolean',
      description:
        '`schema.features.stacked`: on by default, so below a container width of 720px (`md`) each row becomes a card. Switch it off to keep rows at every width.',
      table: { category: 'schema.features' },
    },
    status: { control: 'inline-radio', options: ['idle', 'loading', 'empty', 'error'] },
  },
  parameters: {
    // An open table is drawn on the page itself, so its examples reach the edges of the story.
    layout: 'fullscreen',
    toProps,
    // How the table's callbacks are written in a recording.
    report: reports,
    kit: {
      // The switches are not props, so the docs page shows them under the first example.
      switches: SWITCHES,
      guides: {
        'Guide: controlled state, composing your own structure, styling, accessibility':
          'guides-table--docs',
        'Schema reference': 'guides-table-schema--docs',
        'DOM contract: the parts and attributes to style against':
          'guides-table-dom-contract--docs',
      },
    },
    // What has a name in the reader's code is written by that name.
    snippet: { named: { devices, manyDevices, deviceDetails, rowHints } },
  },
});

/**
 * A schema and the rows are enough for a table. The schema is plain JSON: it names the columns and
 * switches features on. Use the controls to switch one on and see what it adds to the schema.
 */
export const Default = meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', sortable: true, emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
        { id: 'ingress', header: 'In', align: 'end', sortable: true },
        { id: 'egress', header: 'Out', align: 'end', sortable: true },
        { id: 'firmware', header: 'Firmware', accessor: 'meta.firmware', emphasis: 'low' },
      ],
    },
    data: devices,
    clientSorting: true,
    renderDrawer: deviceDetails,
    appearance: 'open',
    density: 'normal',
    zebra: false,
    selection: false,
    expandable: false,
    grouping: false,
    stacked: true,
  },
  // The controls are the switches, and the prop that changes what the whole table shows.
  parameters: { controls: { include: [...SWITCHES, 'status'] } },
});

/** Wider than most windows, with a column pinned at each end: a table that scrolls sideways. */
const wideColumns: TableSchema['columns'] = [
  {
    id: 'name',
    header: 'Device',
    pin: 'start',
    width: '180px',
    sortable: true,
    emphasis: 'high',
  },
  { id: 'site', header: 'Site', group: 'Location', minWidth: '180px' },
  { id: 'status', header: 'Status', group: 'Location', minWidth: '160px' },
  {
    id: 'ingress',
    header: 'In',
    group: 'Traffic',
    align: 'end',
    sortable: true,
    minWidth: '160px',
  },
  {
    id: 'egress',
    header: 'Out',
    group: 'Traffic',
    align: 'end',
    sortable: true,
    minWidth: '160px',
  },
  { id: 'seen', header: 'Last seen', accessor: 'meta.seen', minWidth: '240px' },
  {
    id: 'firmware',
    header: 'Firmware',
    accessor: 'meta.firmware',
    emphasis: 'low',
    pin: 'end',
    width: '120px',
  },
];

/**
 * A column with `pin` stays put at the start or the end while the others scroll sideways. Here
 * the device stays at the start and the firmware at the end.
 *
 * The same schema shows the other things a column says about itself: the group its header sits
 * under (`group`), its alignment, emphasis and width, and that it sorts.
 */
export const PinnedColumns = meta.story({
  name: 'Pinned columns',
  args: {
    schema: { rowKey: 'id', columns: wideColumns },
    data: devices,
    clientSorting: true,
  },
});

/**
 * With `expandable` on, each row has a toggle that opens a drawer under it. What the drawer
 * shows is yours (`renderDrawer`): text here, any content in a screen. A table given no
 * `renderDrawer` has nothing to open, so its toggles are disabled.
 *
 * `expandable.when` says which rows can open. The offline device cannot: it keeps its toggle, so
 * the column stays aligned, but the toggle is disabled. That row also carries a hint
 * (`getRowHints`), which tones and disables the whole row without styling its cells.
 */
export const ExpandableRows = meta.story({
  name: 'Expandable rows',
  args: {
    schema: {
      rowKey: 'id',
      features: { expandable: { when: { accessor: 'status', not: 'offline' } } },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
        { id: 'ingress', header: 'In', align: 'end' },
        { id: 'egress', header: 'Out', align: 'end' },
      ],
    },
    data: devices,
    renderDrawer: deviceDetails,
    getRowHints: rowHints,
    // The first row starts open, so the drawer is seen without a click.
    initialState: { expanded: { d1: true } },
  },
});

/**
 * The row open elsewhere on the screen, in a side panel or a quick view, is the active row
 * (`activeRowKey`): highlighted, and announced as the current one. The screen holds it, setting
 * it when its panel opens and clearing it when it closes. It is not selection: here Concourse B
 * is ticked (an accent tint) and Loading dock is open (grey), in the open appearance and the boxed
 * one.
 */
export const ActiveRow = meta.story({
  name: 'Active row',
  args: {
    schema: {
      rowKey: 'id',
      features: { selection: true },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
      ],
    },
    data: devices,
    activeRowKey: 'd3',
    initialState: { rowSelection: { d2: true } },
  },
  parameters: {
    each: [
      {},
      {
        schema: {
          rowKey: 'id',
          features: { selection: true, appearance: 'boxed' },
          columns: [
            { id: 'name', header: 'Device', emphasis: 'high' },
            { id: 'site', header: 'Site' },
            { id: 'status', header: 'Status' },
          ],
        },
      },
    ] satisfies Each<Props>,
  },
});

const stickyColumns: TableSchema['columns'] = [
  { id: 'name', header: 'Device', emphasis: 'high' },
  { id: 'site', header: 'Site' },
  { id: 'status', header: 'Status' },
  { id: 'ingress', header: 'In', align: 'end' },
  { id: 'egress', header: 'Out', align: 'end' },
];

/**
 * With `stickyHeader`, the header stays at the top of the screen once the page has scrolled the
 * table that far, and leaves with the table's last row. The table still scrolls sideways in its
 * own box, and its pinned columns stay put: scroll the example both ways.
 *
 * `stickyOffset` is how far below the top of the screen the header rests: the height of a bar
 * fixed across the top of the product, 48px here. For every table in a product, set the
 * theme's `--table-sticky-offset` once instead.
 */
export const StickyHeader = meta.story({
  name: 'Sticky header',
  args: {
    schema: { rowKey: 'id', features: { stickyHeader: true }, columns: wideColumns },
    data: manyDevices,
    stickyOffset: '48px',
  },
  parameters: {
    // The story's page has a bar fixed across its top, for the header to stick under.
    page: { topBar: '48px' },
    // On the Docs page the example gets a window of its own to scroll in.
    docs: { story: { inline: false, height: '420px' } },
  },
});

/**
 * `grouping.stickyGroupHeader` keeps each group's header in view as well. It rests under the
 * column header when that is sticky, and at the offset when it is not.
 *
 * A table whose group headers stick to the screen does not scroll sideways by itself, and
 * pinned columns in it are plain columns. Give it a height (`maxHeight`) if it needs both.
 */
export const StickyGroupHeaders = meta.story({
  name: 'Sticky group headers',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      features: {
        stickyHeader: true,
        grouping: { by: 'site', stickyGroupHeader: true },
      },
      columns: stickyColumns,
    },
    data: manyDevices,
    stickyOffset: '48px',
  },
  parameters: {
    page: { topBar: '48px' },
    docs: { story: { inline: false, height: '420px' } },
  },
});

/**
 * Give the table a height (`maxHeight`) and it scrolls inside itself: the header stays at the
 * top of the table, not of the screen.
 */
export const StickyHeaderInside = meta.story({
  name: 'Sticky header, in a table with a height',
  tags: ['!dev'],
  args: {
    schema: { rowKey: 'id', features: { stickyHeader: true }, columns: stickyColumns },
    data: devices,
    maxHeight: '180px',
  },
});

/**
 * Loading, no rows, and an error, each with your own content in `slots`. With no rows the state
 * takes the rows' place; while rows are shown, loading is laid over them.
 */
export const States = meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
      ],
    },
    slots: {
      loading: 'Loading devices…',
      empty: 'No devices yet',
      error: 'Could not load devices',
    },
    data: [],
  },
  parameters: {
    each: [
      { data: [], status: 'loading' },
      { data: [] },
      { data: [], status: 'error' },
      { data: devices, status: 'loading' },
    ] satisfies Each<Props>,
  },
});

/**
 * The table answers to the width of what it is in, not of the window. A column can be shown from
 * a breakpoint up (`visibleFrom`) or only below one (`visibleUntil`): here In and Out are one
 * combined column until there is room for two. Below `stacked.below` each row becomes a card.
 *
 * Drag the edge of the box to change its width, or press a button above it to jump to a width in
 * each range.
 */
export const Responsive = meta.story({
  args: {
    schema: {
      rowKey: 'id',
      features: { stacked: { below: 'sm' } },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        {
          id: 'traffic',
          header: 'Traffic',
          visibleUntil: 'md',
          cell: {
            type: 'composite',
            options: {
              separator: '/',
              parts: [
                { accessor: 'ingress', label: 'In' },
                { accessor: 'egress', label: 'Out' },
              ],
            },
          },
        },
        { id: 'ingress', header: 'In', align: 'end', visibleFrom: 'md' },
        { id: 'egress', header: 'Out', align: 'end', visibleFrom: 'md' },
      ],
    },
    data: devices,
  },
  // A box to drag, with a button for a width in each range: narrower than `sm` (480px), between
  // `sm` and `md` (720px), and wider than `md`.
  parameters: { widths: [360, 600, 840] },
});

/**
 * The screen's and the server's part in sorting by a server, played by Storybook. No server is
 * running: the rows are sorted here, after a wait.
 */
const sortOnServer: Respond<Props> = {
  onSortingChange: async ({ update, delay }, sorting) => {
    // The screen keeps the sort, and shows the table as loading while it asks for the rows.
    update({ state: { sorting }, status: 'loading' });
    await delay(600);
    // The answer: the rows in that order.
    const sorted = sortRows(devices, sorting, (device, id) => device[id as keyof Device]);
    update({ data: sorted, status: 'idle' });
  },
};

const serverSorted: Props = {
  schema: {
    rowKey: 'id',
    columns: [
      { id: 'name', header: 'Device', sortable: true, emphasis: 'high' },
      { id: 'site', header: 'Site', sortable: true },
      { id: 'status', header: 'Status' },
      { id: 'ingress', header: 'In', align: 'end', sortable: true },
      { id: 'egress', header: 'Out', align: 'end', sortable: true },
    ],
  },
  data: devices,
  state: { sorting: [] },
  slots: { loading: 'Loading devices…' },
};

/**
 * When a server sorts the rows, the screen holds the sort: pass it in `state` and the table
 * stops sorting for itself. A click on a header is only reported (`onSortingChange`). The screen
 * asks the server for the rows in that order, shows the table as loading meanwhile, and passes
 * the new rows when they arrive.
 *
 * The table never talks to a server, so none is needed to show this. In this example Storybook
 * plays the screen and the server: click a header and the rows come back sorted after a moment.
 */
export const ServerSorting = meta.story({
  name: 'Sorted by a server',
  args: serverSorted,
  parameters: {
    respond: sortOnServer,
    // What the screen writes. The request is the screen's own (`useDevices` stands for it).
    snippet: {
      code: `const [sorting, setSorting] = useState<SortingState>([]);
// Your own request: it asks the server for the rows in this order.
const { data, isLoading } = useDevices({ sorting });

<DataTable
  schema={schema}
  data={data ?? []}
  status={isLoading ? 'loading' : 'idle'}
  state={{ sorting }}
  onSortingChange={setSorting}
  slots={{ loading: 'Loading devices…' }}
/>`,
    },
  },
});

/**
 * A product changes one table by setting the table's own values (`--_<thing>`) in a layer of its
 * own, declared after the kit's. Here the product's stylesheet gives a table shorter rows and a
 * green header and hover, whatever its density and appearance, and its own colour for the rows
 * the screen marks as a problem (`getRowHints` gives the offline device the `danger` tone):
 *
 * ```css
 * @layer component, overrides;
 *
 * @layer overrides {
 *   [data-ui="table"].product-sites {
 *     --_row-height: 40px;
 *     --_header-background: var(--green-a3);
 *     --_row-hover-background: var(--green-a2);
 *   }
 *
 *   [data-ui="table"].product-sites [data-ui="table-row"][data-tone="danger"] {
 *     --_row-background: var(--orange-a3);
 *   }
 * }
 * ```
 *
 * `data-ui="table"` and the names of the table's parts (`table-row`, `table-header-cell` and the
 * rest, in the DOM contract) are for styling and do not change between versions. To change every
 * table, set the theme's tokens instead (`--table-normal-row-height`,
 * `--table-open-header-background`).
 */
export const Customised = meta.story({
  name: 'Customised by a product',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
      ],
    },
    data: devices,
    getRowHints: rowHints,
  },
  parameters: {
    each: [{}, { className: 'product-sites' }] satisfies Each<Props>,
  },
});

// ---- Scenarios: scripted, recorded and compared; not shown on the docs page -------
//
// Each one pins down a part of the table's behaviour. `parameters.covers` says which, and heads
// the recorded file (`packages/table/baselines/components-table--<story>.txt`).

const deviceColumns: TableSchema['columns'] = [
  { id: 'name', header: 'Device', sortable: true, emphasis: 'high', width: '200px' },
  { id: 'site', header: 'Site', group: 'Location' },
  { id: 'status', header: 'Status', group: 'Location' },
  { id: 'ingress', header: 'In', align: 'end', sortable: true, group: 'Traffic' },
  { id: 'egress', header: 'Out', align: 'end', group: 'Traffic' },
  {
    id: 'firmware',
    header: 'Firmware',
    accessor: 'meta.firmware',
    emphasis: 'low',
    visibleFrom: 'md',
  },
];

const pinnedColumns: TableSchema['columns'] = [
  { id: 'id', header: 'ID', pin: 'start', width: '72px' },
  { id: 'name', header: 'Device', pin: 'start', width: '180px', sortable: true },
  { id: 'site', header: 'Site', minWidth: '160px' },
  { id: 'ingress', header: 'In', align: 'end', width: '120px', maxWidth: '160px' },
  { id: 'egress', header: 'Out', align: 'end' },
  { id: 'status', header: 'Status', pin: 'end', width: '120px' },
];

export const Sorting = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      id: 'devices',
      rowKey: 'id',
      features: { zebra: true, density: 'compact', stickyHeader: true },
      columns: [
        ...deviceColumns,
        { id: 'seen', header: 'Seen', accessor: 'meta.seen', cell: { type: 'not-registered' } },
      ],
    },
    data: devices,
    clientSorting: true,
    maxHeight: '320px',
  },
  parameters: {
    covers:
      'Header groups, alignment, emphasis, widths, breakpoint visibility, zebra, density, sticky header, an unknown cell type falling back to text, and uncontrolled client sorting',
  },
  play: steps([
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device, ascending' },
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device, descending' },
    { click: part(PARTS.sortButton), nth: 1, label: 'sort by ingress, empties last' },
  ]),
});

export const SelectionExpansion = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: {
        selection: true,
        expandable: { when: { accessor: 'status', not: 'offline' } },
      },
      columns: deviceColumns.slice(0, 3),
    },
    data: devices,
    labels: {
      selectAll: 'Select every device',
      selectRow: (row) => `Select ${(row.original as Device).name}`,
      expandRow: 'Show details',
      collapseRow: 'Hide details',
      expandColumn: 'Details',
    },
    getRowHints: rowHints,
    renderDrawer: (row: Row<Device>) => `Firmware ${row.original.meta.firmware}`,
  },
  parameters: {
    covers:
      'Multiple selection with select-all and indeterminate, expandable rows with drawer content, a row that cannot expand (its toggle is disabled), row hints, translated labels',
  },
  play: steps([
    { click: part(PARTS.selectRow), nth: 1, label: 'select the second row' },
    { click: part(PARTS.selectAll), label: 'select all' },
    { click: part(PARTS.selectAll), label: 'clear the selection' },
    { click: part(PARTS.expandToggle), nth: 0, label: 'expand the first row' },
    { click: part(PARTS.expandToggle), nth: 0, label: 'collapse the first row' },
    {
      click: part(PARTS.expandToggle),
      nth: 2,
      label: 'click the toggle of the offline row, which cannot expand: nothing happens',
    },
  ]),
});

export const Grouping = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: {
        selection: true,
        grouping: { by: 'site', collapsible: true, stickyGroupHeader: true },
        stickyHeader: true,
      },
      columns: deviceColumns.slice(0, 4),
    },
    data: devices,
    renderGroupHeader: (group: RowGroup<Device>) => `Site: ${String(group.value)}`,
    // A height of its own, so the sticky header and group headers stick inside the table.
    maxHeight: '320px',
  },
  parameters: {
    covers:
      'Rows grouped by a column, collapsible groups, a custom group header, selection inside groups',
  },
  play: steps([
    { click: `${part(PARTS.groupRow)} button`, nth: 0, label: 'collapse the first group' },
    { click: `${part(PARTS.groupRow)} button`, nth: 0, label: 'expand it again' },
  ]),
});

export const GroupingStatic = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { grouping: { by: 'site' } },
      columns: deviceColumns.slice(0, 2),
    },
    data: devices,
  },
  parameters: { covers: 'Groups that cannot collapse, with the default group header' },
});

export const PinnedContained = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { selection: true, expandable: true, stickyHeader: true },
      columns: pinnedColumns,
    },
    data: twoDevices,
    initialState: { columnVisibility: { egress: false } },
    maxHeight: '240px',
  },
  parameters: {
    covers:
      'Pinned start and end columns with schema-derived offsets behind two utility columns, a column hidden through state, in the contained layout. Expandable with no drawer content given: every toggle is disabled and no row is announced as expandable',
  },
});

export const AppearanceBoxed = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { appearance: 'boxed', selection: true },
      columns: deviceColumns.slice(0, 2),
    },
    data: twoDevices,
  },
  parameters: {
    covers:
      'The boxed appearance: the only difference from the default open table is one attribute on the root',
  },
});

export const StickyOffset = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { selection: true, stickyHeader: true },
      columns: pinnedColumns,
    },
    data: twoDevices,
    stickyOffset: '56px',
  },
  parameters: {
    covers:
      'A sticky header in a table as tall as its rows: the page layout, the offset on the root, and pinned columns kept',
  },
});

export const StatusStates = meta.story({
  tags: ['test-only'],
  args: {
    schema: { rowKey: 'id', columns: deviceColumns.slice(0, 2) },
    data: [],
    status: 'loading',
    slots: { loading: 'Loading devices', empty: 'No devices yet', error: 'Could not load devices' },
  },
  parameters: {
    covers: 'Loading, empty and error states as a row and as an overlay, and their slots',
  },
  play: steps([
    { update: { status: 'idle' }, label: 'loaded with no rows: empty state' },
    { update: { data: twoDevices }, label: 'rows arrive' },
    { update: { status: 'loading' }, label: 'refetch while rows are shown: overlay' },
    { update: { status: 'error' }, label: 'refetch fails: error replaces rows' },
    { update: { status: 'idle' }, label: 'recovered' },
  ]),
});

export const StackedComposite = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { stacked: { below: 'sm' }, selection: true, expandable: true },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        {
          id: 'traffic',
          header: 'Traffic',
          visibleUntil: 'lg',
          cell: {
            type: 'composite',
            options: {
              separator: '/',
              parts: [
                { accessor: 'ingress', label: 'In', unit: 'veh' },
                { accessor: 'egress', label: 'Out', unit: 'veh' },
              ],
            },
          },
        },
        { id: 'ingress', header: 'In', align: 'end', visibleFrom: 'lg' },
        { id: 'egress', header: 'Out', align: 'end', visibleFrom: 'lg' },
      ],
    },
    data: devices.slice(0, 3),
    renderDrawer: (row: Row<Device>) => `Last seen ${row.original.meta.seen ?? 'never'}`,
  },
  parameters: {
    covers:
      'The stacked card layout switch, a composite column shown until a breakpoint, and the columns it replaces',
  },
});

export const ControlledSorting = meta.story({
  tags: ['test-only'],
  args: {
    schema: { rowKey: 'id', columns: deviceColumns.slice(0, 2) },
    data: devices,
    state: { sorting: [] },
  },
  parameters: {
    covers:
      'Controlled sorting: the table reports the change and does not reorder or restyle until the screen passes new state',
  },
  play: steps([
    { click: part(PARTS.sortButton), label: 'click sort: reported, nothing changes' },
    {
      update: { state: { sorting: [{ id: 'name', desc: false }] } },
      label: 'the screen applies the sort state (data order is the screen’s job)',
    },
  ]),
});

export const ServerSortingSteps = meta.story({
  tags: ['test-only'],
  args: serverSorted,
  parameters: {
    respond: sortOnServer,
    covers:
      'Sorting by a server, with the screen and the server played by the story: a click is reported, the header and the loading overlay change at once, and the rows change only when the answer arrives',
  },
  play: steps([
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device: reported, loading' },
    { wait: 'response', label: 'the answer arrives: rows in order' },
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device again: descending' },
    { wait: 'response', label: 'the answer arrives: rows reversed' },
    { click: part(PARTS.sortButton), nth: 2, label: 'sort by ingress' },
    { wait: 'response', label: 'the answer arrives: empties last' },
  ]),
});

export const CustomCells = meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device' },
        { id: 'status', header: 'Status', cell: { type: 'shout' } },
      ],
    },
    data: twoDevices,
    cells: { shout: ({ value }) => String(value).toUpperCase() },
  },
  parameters: {
    covers: 'Project-registered cell types looked up by name alongside the built-in text cell',
  },
});
