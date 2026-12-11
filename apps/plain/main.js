/**
 * A page with no React and no build step.
 *
 * Everything imported here is a built file from this repository, loaded by the browser as it is
 * (see the import map in index.html). A component describes itself as plain data and
 * `createRoot(...).render(...)` draws it; the table adds `mountTable`, which also keeps its own
 * state. The schema is the same JSON a React screen would pass to `<DataTable>`.
 */
import { describeButton } from '@future-standard-ui/button/core';
import { describeIconButton } from '@future-standard-ui/icon-button/core';
import { describeLoadingButton } from '@future-standard-ui/loading-button/core';
import { createTableCells } from '@future-standard-ui/table-cells';
import { mountTable } from '@future-standard-ui/table-dom';
import { getThemeController } from '@future-standard-ui/theme';
import { h } from '@future-standard-ui/view';
import { createRoot } from '@future-standard-ui/view/dom';

const schema = {
  id: 'cameras-plain',
  rowKey: 'id',
  columns: [
    {
      id: 'name',
      header: 'Camera',
      sortable: true,
      emphasis: 'high',
      pin: 'start',
      width: '160px',
    },
    {
      id: 'status',
      header: 'Status',
      sortable: true,
      width: '130px',
      cell: {
        type: 'status',
        options: { tones: { online: 'success', degraded: 'warning', offline: 'danger' } },
      },
    },
    { id: 'route', header: 'Route', accessor: 'location.route', group: 'Location', width: '90px' },
    { id: 'office', header: 'Office', accessor: 'location.office', group: 'Location' },
    {
      id: 'storage',
      header: 'Storage',
      accessor: 'storage.usedGb',
      width: '170px',
      cell: {
        type: 'progress',
        options: {
          maxAccessor: 'storage.totalGb',
          thresholds: [
            { from: 0, tone: 'success' },
            { from: 70, tone: 'warning' },
            { from: 90, tone: 'danger' },
          ],
        },
      },
    },
    {
      id: 'lastSeen',
      header: 'Last seen',
      sortable: true,
      width: '150px',
      cell: { type: 'timestamp', options: { secondary: 'relative' } },
    },
    {
      id: 'recording',
      header: 'Recording',
      width: '110px',
      cell: { type: 'switch', options: { action: 'record' } },
    },
    {
      id: 'actions',
      header: '',
      align: 'end',
      width: '90px',
      cell: {
        type: 'actions',
        options: {
          actions: [
            { id: 'open', label: 'Open', icon: 'open', iconOnly: true },
            {
              id: 'restart',
              label: 'Restart',
              icon: 'restart',
              iconOnly: true,
              enabledWhen: { accessor: 'status', not: 'offline' },
            },
          ],
        },
      },
    },
  ],
  features: { selection: 'multiple', expandable: true, density: 'compact' },
};

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();

let cameras = [
  ['North gate', 'online', 'R1', 'Kanto', 212, 500, 2, true],
  ['Tunnel east', 'degraded', 'R1', 'Kanto', 451, 500, 14, true],
  ['Bridge 4', 'online', 'R2', 'Kansai', 96, 250, 1, false],
  ['Toll plaza', 'offline', 'R4', 'Tohoku', 240, 250, 2890, false],
  ['Service area', 'online', 'R4', 'Tohoku', 61, 500, 4, true],
  ['Junction 12', 'online', 'R16', 'Kanto', 388, 500, 0, true],
  ['Rest stop', 'degraded', 'R16', 'Kansai', 173, 250, 47, false],
  ['South gate', 'online', 'R2', 'Kansai', 20, 250, 3, true],
].map(([name, status, route, office, usedGb, totalGb, seen, recording], index) => ({
  id: `cam-${index + 1}`,
  name,
  status,
  location: { route, office },
  storage: { usedGb, totalGb },
  lastSeen: minutesAgo(seen),
  recording,
}));

/** An icon as a description: plain data, drawn fresh in every row that uses it. */
const icon = (...paths) =>
  h(
    'svg',
    {
      attrs: {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
      },
    },
    paths.map((d) => h('path', { attrs: { d } }))
  );

const cells = createTableCells({
  icons: {
    open: icon(
      'M15 3h6v6',
      'M10 14 21 3',
      'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'
    ),
    restart: icon('M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'),
  },
});

const log = document.querySelector('#log');
const say = (text) => {
  log.textContent = text;
};

const mounted = mountTable(document.querySelector('#cameras'), {
  schema,
  data: cameras,
  clientSorting: true,
  cells,
  slots: { loading: 'Loading cameras…', empty: 'No cameras match.' },
  // Content can also be an element the page built itself.
  renderDrawer: (row) => {
    const drawer = document.createElement('div');
    drawer.className = 'drawer';
    const camera = row.original;
    drawer.append(
      Object.assign(document.createElement('strong'), { textContent: camera.name }),
      `${camera.location.office} office, route ${camera.location.route}. ` +
        `${camera.storage.usedGb} of ${camera.storage.totalGb} GB used.`
    );
    return drawer;
  },
  onRowSelectionChange: (selection) =>
    say(`Selected: ${Object.keys(selection).join(', ') || 'none'}`),
  onSortingChange: (sorting) => say(`Sorting: ${JSON.stringify(sorting)}`),
  // The switch reports what the user asked for; the page changes the data and the table follows.
  onCellAction: ({ action, row, detail }) => {
    if (action === 'record') {
      cameras = cameras.map((camera) =>
        camera.id === row.key ? { ...camera, recording: detail } : camera
      );
      mounted.update({ data: cameras });
    }
    say(`Action "${action}" on ${row.original.name}${detail === undefined ? '' : ` → ${detail}`}`);
  },
});

// ---- Buttons ------------------------------------------------------------------------------------
// A button has no state of its own. The page keeps the state and draws the buttons again when it
// changes; the renderer updates the existing elements in place, so focus is not lost.

const theme = getThemeController();
const toolbar = createRoot(document.querySelector('#toolbar'));
let loading = false;
let empty = false;

const reload = () => {
  loading = true;
  mounted.update({ status: 'loading' });
  drawToolbar();
  setTimeout(() => {
    loading = false;
    mounted.update({ status: empty ? 'empty' : 'idle' });
    drawToolbar();
  }, 1500);
};

const toggleEmpty = () => {
  empty = !empty;
  mounted.update({ data: empty ? [] : cameras, status: empty ? 'empty' : 'idle' });
  drawToolbar();
};

const drawToolbar = () =>
  toolbar.render([
    describeLoadingButton(
      { design: 'secondary', size: 'small', loading, onClick: reload, attrs: { id: 'reload' } },
      loading ? 'Reloading…' : 'Reload'
    ),
    describeButton(
      { design: 'outline', size: 'small', onClick: toggleEmpty, attrs: { id: 'empty' } },
      empty ? 'Show cameras' : 'Show empty'
    ),
    describeIconButton(
      {
        label: 'Switch between light and dark',
        design: 'text-only',
        size: 'small',
        onClick: theme.toggle,
        attrs: { id: 'theme' },
      },
      icon('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z')
    ),
  ]);
drawToolbar();

const pressed = (name) => () => say(`Pressed the ${name} button`);
createRoot(document.querySelector('#designs')).render(
  ['primary', 'secondary', 'warning', 'danger', 'outline', 'text-only'].map((design) =>
    describeButton({ design, key: design, onClick: pressed(design) }, design)
  )
);
createRoot(document.querySelector('#sizes')).render([
  ...['xsmall', 'small', 'normal', 'large'].map((size) =>
    describeButton({ size, key: size, onClick: pressed(size) }, size)
  ),
  describeButton({ shadow: true, key: 'shadow', onClick: pressed('shadow') }, 'shadow'),
  describeButton({ disabled: true, key: 'disabled' }, 'disabled'),
  describeLoadingButton({ loading: true, key: 'loading' }, 'loading'),
]);
