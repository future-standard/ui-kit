import { DataTable, type TableSchema } from '@future-standard-ui/table';
import { useMemo, useState } from 'react';
import { type Appearance, type Camera, cameras, createCells } from './ContextExample';
import './context.css';
import { Screen } from './Screen';

type Row = Camera & { route: string; office: string; clips: number; storage: number };

// Thirty rows, so the table is taller than the screen and the header has something to stick over.
const rows: Row[] = Array.from({ length: 30 }, (_, index) => {
  const base = cameras[index % cameras.length];
  const round = Math.floor(index / cameras.length);
  return {
    ...base,
    id: `cam-${index + 1}`,
    name: round === 0 ? base.name : `${base.name} ${round + 1}`,
    route: `R${[1, 2, 4, 16][index % 4]}`,
    office: ['Kanto', 'Kansai', 'Tohoku'][index % 3],
    clips: (index * 7) % 23,
    storage: (index * 13) % 100,
  };
});

const cells = createCells<Row>();

const createSchema = (
  appearance: Appearance,
  stickyHeader: boolean,
  stacked: boolean
): TableSchema => ({
  id: 'cameras-responsive',
  rowKey: 'id',
  features: {
    density: 'comfortable',
    appearance,
    selection: 'multiple',
    // Cameras in an unknown state have nothing to show: their toggle is ghosted.
    expandable: { when: { accessor: 'status', not: 'unknown' } },
    stickyHeader,
    stacked: stacked ? { below: 'sm' } : undefined,
  },
  columns: [
    // Pinned to the start: these stay while the rest scrolls sideways.
    {
      id: 'thumbnail',
      header: '',
      accessor: 'thumbnailUrl',
      cell: { type: 'thumbnail', options: { altAccessor: 'name', width: 56, aspectRatio: '4/3' } },
      width: '72px',
      pin: 'start',
    },
    {
      id: 'kind',
      header: '',
      cell: {
        type: 'icon',
        options: { icons: { camera: 'camera' }, labels: { camera: 'Camera' } },
      },
      width: '40px',
      pin: 'start',
    },
    { id: 'name', header: 'Camera Name', sortable: true, width: '190px', pin: 'start' },
    // Appears once the table's container is at least "md" (720px) wide.
    { id: 'kmPost', header: 'KM Post', sortable: true, width: '110px', visibleFrom: 'md' },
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
    // Appear from "lg" (960px).
    {
      id: 'ptz',
      header: 'PTZ',
      cell: { type: 'boolean', options: { yes: 'Yes', no: 'No' } },
      width: '70px',
      visibleFrom: 'lg',
    },
    { id: 'route', header: 'Route', width: '90px' },
    { id: 'office', header: 'Office', width: '120px', visibleFrom: 'lg' },
    {
      id: 'storage',
      header: 'Storage',
      sortable: true,
      cell: {
        type: 'progress',
        options: {
          label: 'Storage used',
          thresholds: [
            { from: 75, tone: 'warning' },
            { from: 90, tone: 'danger' },
          ],
        },
      },
      width: '180px',
    },
    {
      id: 'clips',
      header: 'Clips',
      align: 'end',
      sortable: true,
      cell: { type: 'number' },
      width: '90px',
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
    // Pinned to the end.
    {
      id: 'actions',
      header: 'Actions',
      align: 'end',
      cell: {
        type: 'actions',
        options: { actions: [{ id: 'open', label: 'Open camera', icon: 'open', iconOnly: true }] },
      },
      width: '88px',
      pin: 'end',
    },
  ],
});

/**
 * The same camera table with everything that makes a table hard to style switched on: columns
 * pinned to both edges, columns that appear at wider sizes, expandable rows and the stacked layout
 * for phones.
 *
 * By default the table is as tall as its rows and the page scrolls, which is how it will mostly be
 * used; when it is narrower than its columns it scrolls sideways under the pinned columns.
 * "Scroll inside the table" gives it a fixed height (the `maxHeight` option) so the rows scroll
 * under a header that stays put. A header cannot stick to the page and keep pinned columns at the
 * same time, so that is a separate switch (`layout: 'page'`).
 */
export const ResponsiveContextExample = () => {
  const [appearance, setAppearance] = useState<Appearance>('open');
  const [width, setWidth] = useState(1000);
  const [scrollInside, setScrollInside] = useState(false);
  const [stickToPage, setStickToPage] = useState(false);
  const [stacked, setStacked] = useState(true);
  const pageLayout = stickToPage && !scrollInside;
  const schema = useMemo(
    () => createSchema(appearance, scrollInside || pageLayout, stacked),
    [appearance, scrollInside, pageLayout, stacked]
  );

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
          Table width
          <input
            type='range'
            min={320}
            max={1000}
            step={10}
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
          />
          <output>{width}px</output>
        </label>
        <label>
          <input
            type='checkbox'
            checked={scrollInside}
            onChange={(event) => setScrollInside(event.target.checked)}
          />
          Scroll inside the table (fixed height, header stays put)
        </label>
        <label>
          <input
            type='checkbox'
            checked={stickToPage}
            disabled={scrollInside}
            onChange={(event) => setStickToPage(event.target.checked)}
          />
          Header sticks to the page (turns pinned columns off)
        </label>
        <label>
          <input
            type='checkbox'
            checked={stacked}
            onChange={(event) => setStacked(event.target.checked)}
          />
          Stack into cards below 480px
        </label>
      </fieldset>

      <Screen count={rows.length}>
        <div className='ctx-resizable' style={{ width }}>
          <DataTable<Row>
            schema={schema}
            data={rows}
            cells={cells}
            clientSorting
            layout={pageLayout ? 'page' : 'contained'}
            maxHeight={scrollInside ? '520px' : undefined}
            initialState={{ rowSelection: { 'cam-3': true }, expanded: { 'cam-2': true } }}
            renderDrawer={(row) => (
              <span>
                {row.original.name} · {row.original.route} · {row.original.office} office ·{' '}
                {row.original.clips} clips
              </span>
            )}
          />
        </div>
      </Screen>
    </div>
  );
};
