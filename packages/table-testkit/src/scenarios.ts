import { PARTS, type TableSchema } from '@future-standard-ui/table-core';
import { defineScenario, type Scenario } from './scenario';

const part = (name: string) => `[data-ui="${name}"]`;

// ---------------------------------------------------------------------------
// Devices: the general-purpose dataset (nested values, nulls, a groupable column)
// ---------------------------------------------------------------------------

type Device = {
  id: string;
  name: string;
  site: string;
  status: 'online' | 'degraded' | 'offline';
  ingress: number | null;
  egress: number | null;
  meta: { firmware: string; seen: string | null };
};

const devices: Device[] = [
  {
    id: 'd1',
    name: 'North gate',
    site: 'Shibuya',
    status: 'online',
    ingress: 1280,
    egress: 1175,
    meta: { firmware: '4.2.1', seen: '2026-09-03T09:00:00Z' },
  },
  {
    id: 'd2',
    name: 'Concourse B',
    site: 'Shibuya',
    status: 'degraded',
    ingress: 310,
    egress: null,
    meta: { firmware: '4.1.0', seen: '2026-09-03T08:15:00Z' },
  },
  {
    id: 'd3',
    name: 'Loading dock',
    site: 'Shinjuku',
    status: 'offline',
    ingress: null,
    egress: null,
    meta: { firmware: '3.9.7', seen: null },
  },
  {
    id: 'd4',
    name: 'Atrium',
    site: 'Shinjuku',
    status: 'online',
    ingress: 2045,
    egress: 1990,
    meta: { firmware: '4.2.1', seen: '2026-09-03T09:05:00Z' },
  },
];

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

const sorting = defineScenario<Device>({
  id: 'sorting',
  covers:
    'Header groups, alignment, emphasis, widths, breakpoint visibility, zebra, density, sticky header, an unknown cell type falling back to text, and uncontrolled client sorting',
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
  options: { clientSorting: true },
  cells: false,
  maxHeight: '320px',
  steps: [
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device, ascending' },
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device, descending' },
    { click: part(PARTS.sortButton), nth: 1, label: 'sort by ingress, empties last' },
  ],
});

const selection = defineScenario<Device>({
  id: 'selection-expansion',
  covers:
    'Multiple selection with select-all and indeterminate, expandable rows with drawer content, a row that cannot expand (its toggle is disabled), row hints, translated labels',
  schema: {
    rowKey: 'id',
    features: {
      selection: 'multiple',
      expandable: { when: { accessor: 'status', not: 'offline' } },
    },
    columns: deviceColumns.slice(0, 3),
  },
  data: devices,
  cells: false,
  labels: {
    selectAll: 'Select every device',
    selectRow: (row) => `Select ${row.original.name}`,
    expandRow: 'Show details',
    collapseRow: 'Hide details',
    expandColumn: 'Details',
  },
  hints: (row) =>
    row.original.status === 'offline' ? { tone: 'danger', state: 'disabled' } : undefined,
  drawer: (row) => `Firmware ${row.original.meta.firmware}`,
  steps: [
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
  ],
});

const singleSelection = defineScenario<Device>({
  id: 'selection-single',
  covers: 'Single selection: radios, no select-all, selecting another row replaces the first',
  schema: {
    rowKey: 'id',
    features: { selection: 'single' },
    columns: deviceColumns.slice(0, 2),
  },
  data: devices,
  cells: false,
  steps: [
    { click: part(PARTS.selectRow), nth: 0, label: 'select the first row' },
    { click: part(PARTS.selectRow), nth: 2, label: 'select the third row' },
  ],
});

const grouping = defineScenario<Device>({
  id: 'grouping',
  covers:
    'Rows grouped by a column, collapsible groups, a custom group header, selection inside groups',
  schema: {
    rowKey: 'id',
    features: {
      selection: 'multiple',
      grouping: { by: 'site', collapsible: true, stickyGroupHeader: true },
      stickyHeader: true,
    },
    columns: deviceColumns.slice(0, 4),
  },
  data: devices,
  cells: false,
  groupHeader: (group) => `Site: ${String(group.value)}`,
  steps: [
    { click: `${part(PARTS.groupRow)} button`, nth: 0, label: 'collapse the first group' },
    { click: `${part(PARTS.groupRow)} button`, nth: 0, label: 'expand it again' },
  ],
});

const plainGrouping = defineScenario<Device>({
  id: 'grouping-static',
  covers: 'Groups that cannot collapse, with the default group header',
  schema: {
    rowKey: 'id',
    features: { grouping: { by: 'site' } },
    columns: deviceColumns.slice(0, 2),
  },
  data: devices,
  cells: false,
});

const pinnedColumns: TableSchema['columns'] = [
  { id: 'id', header: 'ID', pin: 'start', width: '72px' },
  { id: 'name', header: 'Device', pin: 'start', width: '180px', sortable: true },
  { id: 'site', header: 'Site', minWidth: '160px' },
  { id: 'ingress', header: 'In', align: 'end', width: '120px', maxWidth: '160px' },
  { id: 'egress', header: 'Out', align: 'end' },
  { id: 'status', header: 'Status', pin: 'end', width: '120px' },
];

const pinned = defineScenario<Device>({
  id: 'pinned-contained',
  covers:
    'Pinned start and end columns with schema-derived offsets behind two utility columns, a column hidden through state, in the contained layout',
  schema: {
    rowKey: 'id',
    features: { selection: 'multiple', expandable: true, stickyHeader: true },
    columns: pinnedColumns,
  },
  data: devices.slice(0, 2),
  options: { initialState: { columnVisibility: { egress: false } } },
  cells: false,
  maxHeight: '240px',
});

const boxed = defineScenario<Device>({
  id: 'appearance-boxed',
  covers:
    'The boxed appearance: the only difference from the default open table is one attribute on the root',
  schema: {
    rowKey: 'id',
    features: { appearance: 'boxed', selection: 'multiple' },
    columns: deviceColumns.slice(0, 2),
  },
  data: devices.slice(0, 2),
  cells: false,
});

const pageLayout = defineScenario<Device>({
  id: 'layout-page',
  covers: 'The page layout: no scroll wrapper, pins ignored, sticky offset on the root',
  schema: {
    rowKey: 'id',
    features: { selection: 'multiple', stickyHeader: true },
    columns: pinnedColumns,
  },
  data: devices.slice(0, 2),
  options: { layout: 'page' },
  cells: false,
  stickyTop: '56px',
});

const status = defineScenario<Device>({
  id: 'status-states',
  covers: 'Loading, empty and error states as a row and as an overlay, and their slots',
  schema: { rowKey: 'id', columns: deviceColumns.slice(0, 2) },
  data: [],
  options: { status: 'loading' },
  cells: false,
  slots: { loading: 'Loading devices', empty: 'No devices yet', error: 'Could not load devices' },
  steps: [
    { update: { status: 'idle' }, label: 'loaded with no rows: empty state' },
    { update: { data: devices.slice(0, 2) }, label: 'rows arrive' },
    { update: { status: 'loading' }, label: 'refetch while rows are shown: overlay' },
    { update: { status: 'error' }, label: 'refetch fails: error replaces rows' },
    { update: { status: 'idle' }, label: 'recovered' },
  ],
});

const stacked = defineScenario<Device>({
  id: 'stacked-composite',
  covers:
    'The stacked card layout switch, a composite column shown until a breakpoint, and the columns it replaces',
  schema: {
    rowKey: 'id',
    features: { stacked: { below: 'sm' }, selection: 'multiple', expandable: true },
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
  cells: false,
  drawer: (row) => `Last seen ${row.original.meta.seen ?? 'never'}`,
});

const controlled = defineScenario<Device>({
  id: 'controlled-sorting',
  covers:
    'Controlled sorting: the table reports the change and does not reorder or restyle until the screen passes new state',
  schema: { rowKey: 'id', columns: deviceColumns.slice(0, 2) },
  data: devices,
  options: { state: { sorting: [] } },
  cells: false,
  steps: [
    { click: part(PARTS.sortButton), label: 'click sort: reported, nothing changes' },
    {
      update: { state: { sorting: [{ id: 'name', desc: false }] } },
      label: 'the screen applies the sort state (data order is the screen’s job)',
    },
  ],
});

const customCells = defineScenario<Device>({
  id: 'custom-cells',
  covers: 'Project-registered cell types looked up by name alongside the built-in text cell',
  schema: {
    rowKey: 'id',
    columns: [
      { id: 'name', header: 'Device' },
      { id: 'status', header: 'Status', cell: { type: 'shout' } },
    ],
  },
  data: devices.slice(0, 2),
  cells: false,
  customCells: { shout: ({ value }) => String(value).toUpperCase() },
});

// ---------------------------------------------------------------------------
// Clips: one column per standard cell type, three rows (typical, threshold, empty)
// ---------------------------------------------------------------------------

type Clip = {
  id: string;
  name: string | null;
  camera: { id: number; name: string } | null;
  status: 'completed' | 'processing' | 'failed' | null;
  start: string | null;
  frames: number | null;
  sizeBytes: number | null;
  durationSec: number | null;
  thumb: string | null;
  starred: boolean;
  enabled: boolean;
  storage: { used: number | null; total: number };
  kind: 'video' | 'snapshot' | null;
  note: string | null;
};

const clips: Clip[] = [
  {
    id: 'c1',
    name: 'Incident 1000',
    camera: { id: 7, name: 'North gate' },
    status: 'completed',
    start: '2026-09-03T09:00:00Z',
    frames: 9150,
    sizeBytes: 61_800_000,
    durationSec: 305,
    thumb: 'https://example.test/c1.jpg',
    starred: true,
    enabled: true,
    storage: { used: 42, total: 100 },
    kind: 'video',
    note: 'A long descriptive note that will not fit in a narrow column',
  },
  {
    id: 'c2',
    name: 'Incident 1001',
    camera: { id: 8, name: 'South & east' },
    status: 'failed',
    start: '2026-09-02T23:30:00Z',
    frames: 12,
    sizeBytes: 1_530_000_000,
    durationSec: 3725,
    thumb: 'https://example.test/c2.jpg',
    starred: false,
    enabled: false,
    storage: { used: 96, total: 100 },
    kind: 'snapshot',
    note: 'Short',
  },
  {
    id: 'c3',
    name: null,
    camera: null,
    status: null,
    start: null,
    frames: null,
    sizeBytes: null,
    durationSec: null,
    thumb: null,
    starred: false,
    enabled: false,
    storage: { used: null, total: 100 },
    kind: null,
    note: null,
  },
];

const cellsGallery = defineScenario<Clip>({
  id: 'cells-gallery',
  covers:
    'Every standard cell type from JSON options, with typical, threshold-tripping and empty values, and the actions cells report',
  schema: {
    rowKey: 'id',
    columns: [
      {
        id: 'thumb',
        header: 'Preview',
        cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
      },
      {
        id: 'still',
        header: 'Still',
        accessor: 'thumb',
        cell: { type: 'thumbnail', options: { aspectRatio: '4/3', width: 48 } },
      },
      { id: 'name', header: 'Clip' },
      {
        id: 'camera',
        header: 'Camera',
        accessor: 'camera.name',
        cell: {
          type: 'link',
          options: { href: '/cameras/{camera.id}/overview', target: '_blank' },
        },
      },
      {
        id: 'open',
        header: 'Open',
        accessor: 'name',
        cell: { type: 'link', options: { action: 'open-clip' } },
      },
      {
        id: 'status',
        header: 'Status',
        cell: {
          type: 'status',
          options: {
            tones: { completed: 'success', processing: 'info', failed: 'danger' },
            labels: { failed: 'Failed to process' },
            variant: 'badge',
          },
        },
      },
      {
        id: 'state',
        header: 'State',
        accessor: 'status',
        cell: { type: 'status', options: { tones: { completed: 'success' } } },
      },
      { id: 'start', header: 'Start', cell: { type: 'timestamp', options: { bold: true } } },
      {
        id: 'started',
        header: 'Started',
        accessor: 'start',
        cell: { type: 'timestamp', options: { primary: 'date', secondary: 'relative' } },
      },
      {
        id: 'day',
        header: 'Day',
        accessor: 'start',
        cell: { type: 'timestamp', options: { primary: 'date', secondary: 'none' } },
      },
      {
        id: 'ago',
        header: 'Ago',
        accessor: 'start',
        cell: { type: 'timestamp', options: { primary: 'relative' } },
      },
      {
        id: 'frames',
        header: 'Frames',
        align: 'end',
        cell: { type: 'number', options: { unit: 'f' } },
      },
      { id: 'sizeBytes', header: 'Size', align: 'end', cell: { type: 'bytes' } },
      { id: 'durationSec', header: 'Length', align: 'end', cell: { type: 'duration' } },
      { id: 'starred', header: 'Starred', cell: { type: 'boolean', options: { yes: 'Starred' } } },
      {
        id: 'summary',
        header: 'Summary',
        cell: {
          type: 'multiline',
          options: {
            lines: [
              { accessor: 'name', emphasis: 'high' },
              { accessor: 'camera.name', emphasis: 'low', prefix: 'Camera: ' },
            ],
          },
        },
      },
      {
        id: 'pair',
        header: 'Pair',
        cell: {
          type: 'composite',
          options: {
            parts: [
              { accessor: 'frames', unit: 'f' },
              { accessor: 'durationSec', label: 'Len' },
            ],
          },
        },
      },
      {
        id: 'enabled',
        header: 'Enabled',
        cell: {
          type: 'switch',
          options: { label: 'Enable clip', enabledWhen: { accessor: 'status', not: 'failed' } },
        },
      },
      {
        id: 'storage',
        header: 'Storage',
        accessor: 'storage.used',
        cell: {
          type: 'progress',
          options: {
            maxAccessor: 'storage.total',
            label: 'Storage used',
            thresholds: [
              { from: 0, tone: 'success' },
              { from: 75, tone: 'warning' },
              { from: 90, tone: 'danger' },
            ],
          },
        },
      },
      { id: 'note', header: 'Note', cell: { type: 'truncate', options: { maxWidth: '160px' } } },
      {
        id: 'kind',
        header: 'Kind',
        cell: {
          type: 'icon',
          options: { icons: { video: 'play', snapshot: 'camera' }, labels: { video: 'Video' } },
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        pin: 'end',
        width: '160px',
        cell: {
          type: 'actions',
          options: {
            actions: [
              {
                id: 'play',
                label: 'Play',
                icon: 'play',
                visibleWhen: { accessor: 'kind', equals: 'video' },
              },
              {
                id: 'download',
                label: 'Download',
                enabledWhen: { accessor: 'status', equals: 'completed' },
              },
              { id: 'delete', label: 'Delete', icon: 'delete', iconOnly: true, design: 'danger' },
            ],
          },
        },
      },
    ],
  },
  data: clips,
  cells: { locale: 'en-GB', timeZone: 'UTC', now: Date.parse('2026-09-03T12:00:00Z') },
  icons: {
    play: 'M4 2.5v11l9-5.5z',
    camera: 'M2 5h3l1.5-2h3L11 5h3v8H2z',
    delete: 'M3 4h10M6 4V2.5h4V4M4.5 4l.7 9h5.6l.7-9',
  },
  steps: [
    { click: '[data-action="play"]', nth: 0, label: 'click the play action on the first row' },
    {
      click: '[data-action="delete"]',
      nth: 1,
      label: 'click the icon-only delete on the second row',
    },
    { click: 'input[role="switch"]', nth: 0, label: 'flip the switch on the first row' },
    { click: 'td[data-column="open"] button', nth: 0, label: 'click a link that has no URL' },
  ],
});

export const scenarios: Scenario[] = [
  sorting,
  selection,
  singleSelection,
  grouping,
  plainGrouping,
  pinned,
  boxed,
  pageLayout,
  status,
  stacked,
  controlled,
  customCells,
  cellsGallery,
];
