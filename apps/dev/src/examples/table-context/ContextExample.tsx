import { DataTable, type TableSchema } from '@future-standard-ui/table';
import { createTableCells } from '@future-standard-ui/table-cells';
import { Camera as CameraIcon, CircleArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import './context.css';
import { Screen } from './Screen';

export type Camera = {
  id: string;
  thumbnailUrl: string;
  kind: 'camera';
  name: string;
  kmPost: string;
  lastUploadAt: string;
  ptz: boolean;
  status: 'recording' | 'streaming' | 'unknown';
};

/** A stand-in photo: a small landscape drawn as an SVG data URI, so the page needs no network. */
const photo = (sky: string, hill: string, ground: string): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48"><rect width="64" height="48" fill="${sky}"/><path d="M0 30 Q16 14 30 26 T64 20 V48 H0Z" fill="${hill}"/><path d="M0 38 Q22 30 40 37 T64 34 V48 H0Z" fill="${ground}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const photos = [
  photo('#9fb3c8', '#4c6b3f', '#7a7f85'),
  photo('#c9d6e2', '#5f7d4e', '#a9adb0'),
  photo('#aebccb', '#56615a', '#5d6f79'),
  photo('#b7c6d4', '#48603f', '#6e7c84'),
];

// The same ten cameras as the Figma "Table Experiment" file
// (docs/figma/examples/table-experiment/cameras.rows.json).
export const cameras: Camera[] = [
  ['Above Gate', '1km 下', '2026-08-26T14:32:00+09:00', true, 'recording'],
  ['Roadway', '12km 下', '2026-08-26T14:32:00+09:00', false, 'recording'],
  ['Reservoir East', '17km 上', '2026-08-26T14:31:00+09:00', true, 'recording'],
  ['Water Level', '19km 上', '2026-08-26T14:30:00+09:00', false, 'recording'],
  ['Spillway Crest', '32km 下', '2026-08-26T14:28:00+09:00', true, 'streaming'],
  ['Gate House', '34km 下', '2026-08-26T14:26:00+09:00', false, 'streaming'],
  ['Intake Tower', '76km 上', '2026-08-26T14:23:00+09:00', true, 'streaming'],
  ['Downstream Channel', '81km 下', '2026-08-24T09:14:00+09:00', false, 'unknown'],
  ['Access Road', '82km 上', '2026-08-05T11:02:00+09:00', false, 'unknown'],
  ['Crest Walkway', '89km 下', '2026-08-05T10:58:00+09:00', true, 'unknown'],
].map(([name, kmPost, lastUploadAt, ptz, status], index) => ({
  id: `cam-${index + 1}`,
  thumbnailUrl: photos[index % photos.length],
  kind: 'camera',
  name,
  kmPost,
  lastUploadAt,
  ptz,
  status,
})) as Camera[];

export type Appearance = 'open' | 'boxed';
type SelectedRows = 'checkbox' | 'highlight';

// The Figma table's schema (docs/figma/examples/table-experiment/cameras.schema.json), with the
// thumbnail at 4:3 and the relative time first, as in the product's own design.
const createSchema = (appearance: Appearance): TableSchema => ({
  id: 'cameras-list',
  rowKey: 'id',
  features: { density: 'comfortable', selection: 'multiple', appearance },
  columns: [
    {
      id: 'thumbnail',
      header: '',
      accessor: 'thumbnailUrl',
      cell: { type: 'thumbnail', options: { altAccessor: 'name', width: 56, aspectRatio: '4/3' } },
      width: '72px',
    },
    {
      id: 'kind',
      header: '',
      cell: {
        type: 'icon',
        options: { icons: { camera: 'camera' }, labels: { camera: 'Camera' } },
      },
      width: '40px',
    },
    { id: 'name', header: 'Camera Name', sortable: true, minWidth: '200px' },
    { id: 'kmPost', header: 'KM Post', sortable: true, width: '110px' },
    {
      id: 'lastUpload',
      header: 'Last Upload',
      accessor: 'lastUploadAt',
      cell: {
        type: 'timestamp',
        options: {
          primary: 'relative',
          date: {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          },
          locale: 'en-ZA',
        },
      },
      width: '160px',
    },
    {
      id: 'ptz',
      header: 'PTZ',
      cell: { type: 'boolean', options: { yes: 'Yes', no: 'No' } },
      width: '70px',
    },
    {
      id: 'status',
      header: 'Status',
      sortable: true,
      cell: {
        type: 'status',
        options: {
          variant: 'badge',
          tones: { recording: 'danger', streaming: 'success', unknown: 'neutral' },
          labels: { recording: 'Recording', streaming: 'Streaming', unknown: 'Unknown' },
        },
      },
      width: '130px',
    },
    {
      id: 'actions',
      header: 'Actions',
      align: 'end',
      cell: {
        type: 'actions',
        options: { actions: [{ id: 'open', label: 'Open camera', icon: 'open', iconOnly: true }] },
      },
      width: '100px',
    },
  ],
});

/** The standard cells as this product would configure them, for any row type. */
export const createCells = <TRow,>() =>
  createTableCells<TRow>({
    timeZone: 'Asia/Tokyo',
    // Frozen at the moment the design shows, so "how long ago" reads the same every day.
    now: () => Date.parse('2026-08-26T14:32:00+09:00'),
    icons: { camera: <CameraIcon size={16} />, open: <CircleArrowRight size={16} /> },
  });

const cells = createCells<Camera>();

/**
 * The camera list from the Figma "Table Experiment", inside a stand-in for the product's screen,
 * to judge the table's two appearances where they will live. `open` is the kit default; `boxed`
 * is `features.appearance: 'boxed'` in the schema. Tinting selected rows is a two-token override
 * (see `context.css`).
 */
export const ContextExample = () => {
  const [appearance, setAppearance] = useState<Appearance>('open');
  const [selectedRows, setSelectedRows] = useState<SelectedRows>('checkbox');
  const schema = useMemo(() => createSchema(appearance), [appearance]);

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <fieldset className='ctx-controls'>
        <label>
          Table style
          <select
            value={appearance}
            onChange={(event) => setAppearance(event.target.value as Appearance)}
          >
            <option value='open'>Open (kit default)</option>
            <option value='boxed'>Boxed</option>
          </select>
        </label>
        <label>
          Selected rows
          <select
            value={selectedRows}
            disabled={appearance === 'boxed'}
            onChange={(event) => setSelectedRows(event.target.value as SelectedRows)}
          >
            <option value='checkbox'>Checkbox only</option>
            <option value='highlight'>Checkbox and row highlight</option>
          </select>
        </label>
      </fieldset>

      <Screen count={cameras.length}>
        <div data-selected-rows={selectedRows}>
          <DataTable<Camera>
            schema={schema}
            data={cameras}
            cells={cells}
            clientSorting
            initialState={{ rowSelection: { 'cam-3': true, 'cam-6': true } }}
          />
        </div>
      </Screen>
    </div>
  );
};
