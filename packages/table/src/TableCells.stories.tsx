import type { Each } from '../../../.storybook/drawStory';
import preview from '../../../.storybook/preview';
import { steps } from '../../../.storybook/recording';
import { createTableCells } from './cells';
import type { CellRenderers } from './context';
import { DataTable, type DataTableProps } from './DataTable';
import { type Clip, callbacks, clips, icons, NOW, reports } from './stories.shared';

type Props = DataTableProps<Clip>;

/**
 * The settings the cells are made with, once, for every table in an app. They are the controls
 * on `Default`: change the locale and the numbers and dates in the table follow.
 */
type CellSettings = {
  locale?: string;
  timeZone?: string;
  placeholder?: string;
};

const made = new Map<string, CellRenderers<Clip>>();

/** One set of cells per combination of settings, so a table keeps the set it was given. */
const cellsFor = ({ locale, timeZone, placeholder }: CellSettings): CellRenderers<Clip> => {
  const key = JSON.stringify([locale, timeZone, placeholder]);
  const cells =
    made.get(key) ??
    createTableCells<Clip>({ locale, timeZone, placeholder, icons, now: () => NOW });
  made.set(key, cells);
  return cells;
};

/** A story's settings as the table's props: the cell settings become the table's `cells`. */
const toProps = ({
  locale,
  timeZone,
  placeholder,
  schema,
  data,
  ...props
}: Props & CellSettings): Props => ({
  schema,
  data,
  ...props,
  cells: props.cells ?? cellsFor({ locale, timeZone, placeholder }),
});

const statusTones = { completed: 'success', processing: 'info', failed: 'danger' };

/**
 * The standard cells, by what they show. A story is a table whose columns each use one cell; the
 * rows are a typical clip, one that trips the thresholds, and one with nothing set.
 *
 * The sidebar lists the Docs page and `Default`. The stories tagged `!dev` are the catalogue on
 * the Docs page, one per family of cells. `CellsGallery`, tagged `test-only`, is every cell and
 * every option in one table, kept for the tests.
 */
const meta = preview.meta({
  // Under Table in the sidebar.
  title: 'Components/Table/Cells',
  // The controls are the settings the cells are made with, not the table's props.
  component: DataTable as (props: Props & CellSettings) => ReturnType<typeof DataTable>,
  args: {
    ...callbacks(),
    data: clips,
    locale: 'en-GB',
    timeZone: 'UTC',
    placeholder: '—',
  },
  argTypes: {
    locale: {
      control: 'select',
      options: ['en-GB', 'en-US', 'ja-JP', 'de-DE'],
      description: 'How numbers and dates are written. Defaults to the browser’s locale.',
    },
    timeZone: {
      control: 'select',
      options: ['UTC', 'Asia/Tokyo', 'Europe/London', 'America/New_York'],
      description: 'The time zone timestamps are shown in. Defaults to the browser’s.',
    },
    placeholder: {
      control: 'text',
      description: 'What an empty value shows.',
    },
  },
  parameters: {
    layout: 'fullscreen',
    toProps,
    report: reports,
    controls: { include: ['locale', 'timeZone', 'placeholder'] },
    docs: {
      description: {
        component: [
          'The 16 standard cells. A column names the cell it wants in the schema',
          "(`cell: { type: 'status', options: { … } }`) and the table is given the set once, as",
          '`cells`. A cell reads its settings from the column’s `options`, which are plain JSON,',
          'and reports what the user does through the table’s `onCellAction`.',
        ].join(' '),
      },
    },
    kit: {
      imports: [
        "import { createTableCells, DataTable } from '@future-standard-ui/table';",
        '',
        '// Once for the app. Every table is given the same set.',
        "const cells = createTableCells({ locale: 'en-GB', timeZone: 'UTC' });",
      ].join('\n'),
      guides: {
        'Reference: every cell, its options, and writing your own': 'guides-table-cells--docs',
      },
    },
    // The rows have a name in the reader's code, and so does the set of cells.
    snippet: { named: { clips }, props: { cells: 'cells' } },
  },
});

/**
 * A table of clips using the cells most screens need: a picture, a link, a status, a time, a
 * length, a size and a row of actions. The controls are the settings the cells are made with.
 */
export const Default = meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'thumb',
          header: 'Preview',
          cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
        },
        {
          id: 'name',
          header: 'Clip',
          emphasis: 'high',
          cell: { type: 'link', options: { action: 'open-clip' } },
        },
        { id: 'camera', header: 'Camera', accessor: 'camera.name' },
        {
          id: 'status',
          header: 'Status',
          cell: { type: 'status', options: { tones: statusTones, variant: 'badge' } },
        },
        { id: 'start', header: 'Started', cell: { type: 'timestamp' } },
        { id: 'durationSec', header: 'Length', align: 'end', cell: { type: 'duration' } },
        { id: 'sizeBytes', header: 'Size', align: 'end', cell: { type: 'bytes' } },
        {
          id: 'actions',
          header: 'Actions',
          cell: {
            type: 'actions',
            options: {
              actions: [
                { id: 'play', label: 'Play', icon: 'play' },
                { id: 'delete', label: 'Delete', icon: 'delete', iconOnly: true, design: 'danger' },
              ],
            },
          },
        },
      ],
    },
  },
});

/**
 * `text` is the cell a column gets when it names none. `truncate` cuts long text to a width,
 * `multiline` stacks several values of the row, and `composite` puts several on one line.
 */
export const Text = meta.story({
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'text' },
        {
          id: 'note',
          header: 'truncate',
          cell: { type: 'truncate', options: { maxWidth: '160px' } },
        },
        {
          id: 'summary',
          header: 'multiline',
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
          header: 'composite',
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
      ],
    },
  },
});

/**
 * `number` follows the locale and can carry a unit; `bytes` and `duration` choose their own
 * units; `progress` is a bar against a maximum, toned by thresholds.
 */
export const Numbers = meta.story({
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'frames',
          header: 'number',
          align: 'end',
          cell: { type: 'number', options: { unit: 'f' } },
        },
        { id: 'sizeBytes', header: 'bytes', align: 'end', cell: { type: 'bytes' } },
        { id: 'durationSec', header: 'duration', align: 'end', cell: { type: 'duration' } },
        {
          id: 'storage',
          header: 'progress',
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
      ],
    },
  },
});

/**
 * `timestamp` shows a time, a date, or how long ago, on one line or two. The examples treat
 * noon on 3 September 2026 as now.
 */
export const DatesAndTimes = meta.story({
  name: 'Dates and times',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'start', header: 'timestamp', cell: { type: 'timestamp' } },
        {
          id: 'started',
          header: 'date, then how long ago',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'date', secondary: 'relative' } },
        },
        {
          id: 'day',
          header: 'date only',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'date', secondary: 'none' } },
        },
        {
          id: 'ago',
          header: 'how long ago',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'relative' } },
        },
      ],
    },
  },
});

/**
 * `status` maps a value to a tone and a label, as a dot or a badge. `boolean` shows a yes or a
 * no, and `icon` maps a value to one of the icons the cells were made with.
 */
export const StatusAndFlags = meta.story({
  name: 'Status and flags',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'state',
          header: 'status',
          accessor: 'status',
          cell: { type: 'status', options: { tones: statusTones } },
        },
        {
          id: 'status',
          header: 'status, as a badge',
          cell: {
            type: 'status',
            options: {
              tones: statusTones,
              labels: { failed: 'Failed to process' },
              variant: 'badge',
            },
          },
        },
        {
          id: 'starred',
          header: 'boolean',
          cell: { type: 'boolean', options: { yes: 'Starred' } },
        },
        {
          id: 'kind',
          header: 'icon',
          cell: {
            type: 'icon',
            options: { icons: { video: 'play', snapshot: 'camera' }, labels: { video: 'Video' } },
          },
        },
      ],
    },
  },
});

/**
 * `thumbnail` is a picture at a fixed size, with a placeholder when there is none or it does not
 * load; the placeholder shows the `no-image` icon when the screen supplies one. `link` goes to a
 * URL made from the row, or reports an action for the screen to handle.
 */
export const PicturesAndLinks = meta.story({
  name: 'Pictures and links',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'thumb',
          header: 'thumbnail',
          cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
        },
        {
          id: 'still',
          header: 'thumbnail, 4 by 3',
          accessor: 'thumb',
          cell: { type: 'thumbnail', options: { aspectRatio: '4/3', width: 48 } },
        },
        {
          id: 'camera',
          header: 'link to a URL',
          accessor: 'camera.name',
          cell: { type: 'link', options: { href: '/cameras/{camera.id}/overview' } },
        },
        {
          id: 'open',
          header: 'link that reports an action',
          accessor: 'name',
          cell: { type: 'link', options: { action: 'open-clip' } },
        },
      ],
    },
  },
});

/** The columns of the row-lines example: a picture and an icon before the first text column. */
const lineColumns = {
  thumb: {
    id: 'thumb',
    header: 'Preview',
    cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
  },
  kind: {
    id: 'kind',
    header: '',
    cell: { type: 'icon', options: { icons: { video: 'play', snapshot: 'camera' } } },
  },
  name: { id: 'name', header: 'Clip' },
  status: {
    id: 'status',
    header: 'Status',
    cell: { type: 'status', options: { tones: statusTones } },
  },
};

/**
 * The line under a row starts at the first text column: the pictures before it, `thumbnail` and
 * `icon` cells, draw none, nor do the select and expand columns. A column's `divider` overrides
 * that, in its header too: `true` draws the line under it, `false` leaves it out. In the boxed
 * appearance every column draws it.
 */
export const RowLines = meta.story({
  name: 'Row lines',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [lineColumns.thumb, lineColumns.kind, lineColumns.name, lineColumns.status],
    },
  },
  parameters: {
    each: [
      {
        schema: {
          rowKey: 'id',
          columns: [lineColumns.thumb, lineColumns.kind, lineColumns.name, lineColumns.status],
        },
      },
      {
        schema: {
          rowKey: 'id',
          columns: [
            { ...lineColumns.thumb, divider: true },
            { ...lineColumns.kind, divider: true },
            lineColumns.name,
            lineColumns.status,
          ],
        },
      },
      {
        schema: {
          rowKey: 'id',
          columns: [
            lineColumns.thumb,
            lineColumns.kind,
            lineColumns.name,
            { ...lineColumns.status, divider: false },
          ],
        },
      },
    ] satisfies Each<Props>,
  },
});

/**
 * `switch` and `actions` are the cells a user presses. Neither changes anything itself: each
 * reports to `onCellAction`, and a condition on the row can disable or hide a control.
 */
export const SwitchesAndActions = meta.story({
  name: 'Switches and actions',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Clip' },
        {
          id: 'enabled',
          header: 'switch',
          cell: {
            type: 'switch',
            options: { label: 'Enable clip', enabledWhen: { accessor: 'status', not: 'failed' } },
          },
        },
        {
          id: 'actions',
          header: 'actions',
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
  },
});

// ---- Scenario: scripted, recorded and compared in both forms; not shown on the docs page --------

export const CellsGallery = meta.story({
  tags: ['test-only'],
  args: {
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
          // No `action` option: the action is named after the column.
          cell: { type: 'link' },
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
        {
          id: 'starred',
          header: 'Starred',
          cell: { type: 'boolean', options: { yes: 'Starred' } },
        },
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
  },
  parameters: {
    covers:
      'Every standard cell type from JSON options, with typical, threshold-tripping and empty values, and the actions cells report',
  },
  play: steps([
    { click: '[data-action="play"]', nth: 0, label: 'click the play action on the first row' },
    {
      click: '[data-action="delete"]',
      nth: 1,
      label: 'click the icon-only delete on the second row',
    },
    { click: 'input[role="switch"]', nth: 0, label: 'flip the switch on the first row' },
    {
      click: 'td[data-column="open"] button',
      nth: 0,
      label: 'click a link that has no URL: the action is named after its column',
    },
  ]),
});

export const PictureThatFailsToLoad = meta.story({
  name: 'Picture that fails to load',
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'thumb',
          header: 'Preview',
          cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
        },
        { id: 'name', header: 'Clip' },
      ],
    },
  },
  parameters: {
    covers:
      'A thumbnail whose picture does not load, and one with no picture: both show the placeholder with the no-image icon, the first keeping its description',
  },
  play: steps([
    { fail: '[data-ui="cell-thumbnail"]', nth: 0, label: "the first row's picture fails to load" },
  ]),
});
