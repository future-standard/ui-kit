import { DataTable, type TableSchema } from '@future-standard-ui/table';
import { createTableCells } from '@future-standard-ui/table-cells';
import {
  Bell,
  Box,
  Camera as CameraIcon,
  Cctv,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleArrowRight,
  LayoutGrid,
  ListFilter,
  Menu,
  Search,
  Settings,
  SquarePlay,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useState } from 'react';
import './context.css';
import './open-table.css';

type Camera = {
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
function photo(sky: string, hill: string, ground: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48"><rect width="64" height="48" fill="${sky}"/><path d="M0 30 Q16 14 30 26 T64 20 V48 H0Z" fill="${hill}"/><path d="M0 38 Q22 30 40 37 T64 34 V48 H0Z" fill="${ground}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const photos = [
  photo('#9fb3c8', '#4c6b3f', '#7a7f85'),
  photo('#c9d6e2', '#5f7d4e', '#a9adb0'),
  photo('#aebccb', '#56615a', '#5d6f79'),
  photo('#b7c6d4', '#48603f', '#6e7c84'),
];

// The same ten cameras as the Figma "Table Experiment" file
// (docs/figma/examples/table-experiment/cameras.rows.json).
const cameras: Camera[] = [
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

// The Figma table's schema (docs/figma/examples/table-experiment/cameras.schema.json), with the
// thumbnail at 4:3 as in the product's own design.
const schema: TableSchema = {
  id: 'cameras-list',
  rowKey: 'id',
  features: { density: 'comfortable', selection: 'multiple' },
  columns: [
    {
      id: 'thumbnail',
      header: '',
      accessor: 'thumbnailUrl',
      cell: { type: 'thumbnail', options: { altAccessor: 'name', width: 56, aspectRatio: '4/3' } },
      width: '80px',
    },
    {
      id: 'kind',
      header: '',
      cell: {
        type: 'icon',
        options: { icons: { camera: 'camera' }, labels: { camera: 'Camera' } },
      },
      width: '48px',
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
          primary: 'date',
          secondary: 'relative',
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
};

const cells = createTableCells<Camera>({
  timeZone: 'Asia/Tokyo',
  // Frozen at the moment the design shows, so "how long ago" reads the same every day.
  now: () => Date.parse('2026-08-26T14:32:00+09:00'),
  icons: { camera: <CameraIcon size={16} />, open: <CircleArrowRight size={16} /> },
});

type Style = 'boxed' | 'open';
type SelectedRows = 'checkbox' | 'highlight';

/**
 * The camera list from the Figma "Table Experiment", inside a stand-in for the product's screen,
 * to judge table styles where they will live. "Boxed" is the kit's default look. "Open" restyles
 * the same table through the kit's override hooks only (see `open-table.css`); no kit code
 * changes between the two.
 */
export function ContextExample() {
  const [style, setStyle] = useState<Style>('open');
  const [selectedRows, setSelectedRows] = useState<SelectedRows>('checkbox');

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <fieldset className='ctx-controls'>
        <label>
          Table style
          <select value={style} onChange={(event) => setStyle(event.target.value as Style)}>
            <option value='open'>Open (matches the Figma)</option>
            <option value='boxed'>Boxed (kit default)</option>
          </select>
        </label>
        <label>
          Selected rows
          <select
            value={selectedRows}
            disabled={style === 'boxed'}
            onChange={(event) => setSelectedRows(event.target.value as SelectedRows)}
          >
            <option value='checkbox'>Checkbox only</option>
            <option value='highlight'>Checkbox and row highlight</option>
          </select>
        </label>
      </fieldset>

      <div className='ctx-screen'>
        <nav className='ctx-rail' aria-label='Product navigation (mock-up)'>
          <span className='ctx-rail-item' style={{ color: 'var(--primary-9)' }}>
            <Box size={30} aria-hidden='true' />
          </span>
          <span className='ctx-rail-item' data-active=''>
            <Cctv size={22} aria-hidden='true' />
          </span>
          <span className='ctx-rail-item'>
            <SquarePlay size={22} aria-hidden='true' />
          </span>
          <span className='ctx-rail-item'>
            <Settings size={22} aria-hidden='true' />
          </span>
          <span className='ctx-rail-item ctx-rail-end'>
            <Menu size={22} aria-hidden='true' />
          </span>
        </nav>

        <div>
          <div className='ctx-topbar'>
            <span className='ctx-guest'>Guest</span>
            <Bell size={20} aria-hidden='true' />
            <User size={20} aria-hidden='true' />
          </div>

          <div className='ctx-content'>
            <div className='ctx-title'>
              <Cctv size={26} aria-hidden='true' />
              <h3>Cameras</h3>
            </div>

            <p className='ctx-label'>Filters:</p>
            <div className='ctx-filters'>
              <span className='ctx-field'>
                <Search size={14} aria-hidden='true' /> Filter by camera name…
              </span>
              <span className='ctx-chip'>
                <Upload size={14} aria-hidden='true' /> Upload Status
                <ChevronDown size={14} aria-hidden='true' />
              </span>
              <span className='ctx-chip'>
                <Trash2 size={14} aria-hidden='true' /> Deletion Status
                <ChevronDown size={14} aria-hidden='true' />
              </span>
            </div>

            <div className='ctx-meta'>
              <span>Showing All ({cameras.length}):</span>
              <div>
                <span>
                  <LayoutGrid size={14} aria-hidden='true' /> Layout: Device
                </span>
                <span>
                  <ListFilter size={14} aria-hidden='true' /> Sorted By: Grid
                  <ChevronDown size={14} aria-hidden='true' />
                </span>
              </div>
            </div>

            <div data-table-style={style} data-selected-rows={selectedRows}>
              <DataTable<Camera>
                schema={schema}
                data={cameras}
                cells={cells}
                clientSorting
                initialState={{ rowSelection: { 'cam-3': true, 'cam-6': true } }}
              />
            </div>

            <div className='ctx-pagination'>
              Items Per Page
              <span className='ctx-chip'>
                100 <ChevronDown size={16} aria-hidden='true' />
              </span>
              <span style={{ marginInlineStart: 24 }}>Page:</span>
              <span className='ctx-chip'>
                1 / 988 <b>GO</b>
              </span>
              <span className='ctx-chip'>
                <ChevronLeft size={16} aria-hidden='true' />
              </span>
              <span className='ctx-chip'>
                <ChevronRight size={16} aria-hidden='true' />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
