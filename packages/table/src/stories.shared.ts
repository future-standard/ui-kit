/**
 * What the table's stories files share: the example data, how the table is mounted with no
 * framework, and how its callbacks are written in a recording.
 */
import type { CellActionEvent } from '@future-standard-ui/table-core';
import { type MountTableOptions, mountTable } from '@future-standard-ui/table-dom';
import { h, type ViewChild } from '@future-standard-ui/view';
import { fn } from 'storybook/test';
import type { Reports } from '../../../.storybook/recording';
import type { PlainSpec } from '../../../.storybook/renderers';
import type { DataTableProps } from './DataTable';

// ---- The table with no framework ----------------------------------------------------------------

/**
 * The same table, mounted with no framework from the same settings. The two forms differ only in
 * the content they accept (React takes nodes; a plain page takes text, descriptions or DOM
 * elements), and the stories only use what both accept: text and descriptions.
 */
export const plainTable = <TRow>(): PlainSpec<DataTableProps<TRow>> => ({
  name: 'mountTable',
  mount: (element, props) => {
    const mounted = mountTable<TRow>(element, props as unknown as MountTableOptions<TRow>);
    return {
      update: (next) => mounted.update(next as unknown as MountTableOptions<TRow>),
      destroy: mounted.destroy,
    };
  },
});

/** Every callback the table fires, as an action Storybook logs and a recording can read. */
export const callbacks = () => ({
  onSortingChange: fn(),
  onRowSelectionChange: fn(),
  onExpandedChange: fn(),
  onCollapsedGroupsChange: fn(),
  onCellAction: fn(),
});

const json = (value: unknown) => JSON.stringify(value);

/** How each callback is written in a recording (`! sorting [{"id":"name","desc":false}]`). */
export const reports = {
  onSortingChange: (value: unknown) => `sorting ${json(value)}`,
  onRowSelectionChange: (value: unknown) => `rowSelection ${json(value)}`,
  onExpandedChange: (value: unknown) => `expanded ${json(value)}`,
  onCollapsedGroupsChange: (value: unknown) => `collapsedGroups ${json(value)}`,
  onCellAction: (event: CellActionEvent) =>
    `cellAction ${event.action} row=${event.row.key} column=${event.column.id}` +
    (event.detail === undefined ? '' : ` detail=${json(event.detail)}`),
} satisfies Reports;

/** A part of the table (one of the core's `PARTS`), as a selector for a scripted step. */
export const part = (name: string) => `[data-ui="${name}"]`;

// ---- Devices: the general-purpose dataset (nested values, nulls, a groupable column) ------------

export type Device = {
  id: string;
  name: string;
  site: string;
  status: 'online' | 'degraded' | 'offline';
  ingress: number | null;
  egress: number | null;
  meta: { firmware: string; seen: string | null };
};

export const devices: Device[] = [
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

/** The first two devices, for the examples that need few rows. */
export const twoDevices = devices.slice(0, 2);

// ---- Clips: one field per standard cell type; a typical row, one that trips the thresholds, ----
// ---- and one with nothing set -------------------------------------------------------------------

export type Clip = {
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

export const clips: Clip[] = [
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

/** A picture that needs no network: a flat colour with the clip's number on it. */
const picture = (label: string, colour: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 36"><rect width="64" height="36" fill="${colour}"/><text x="32" y="23" font-family="sans-serif" font-size="12" fill="#fff" text-anchor="middle">${label}</text></svg>`
  )}`;

/** The same clips with pictures that load, for the examples a reader looks at. */
export const picturedClips: Clip[] = clips.map((clip, index) => ({
  ...clip,
  thumb: clip.thumb && picture(clip.id, ['#3d6fb4', '#b4563d'][index] ?? '#666'),
}));

/** The time the examples are "now", so "3 hours ago" reads the same on every run. */
export const NOW = Date.parse('2026-09-03T12:00:00Z');

/** Named icons for the `icon` and `actions` cells: one path each, written as descriptions. */
export const icons: Record<string, ViewChild> = Object.fromEntries(
  Object.entries({
    play: 'M4 2.5v11l9-5.5z',
    camera: 'M2 5h3l1.5-2h3L11 5h3v8H2z',
    delete: 'M3 4h10M6 4V2.5h4V4M4.5 4l.7 9h5.6l.7-9',
  }).map(([name, d]) => [
    name,
    h(
      'svg',
      {
        attrs: {
          width: '16',
          height: '16',
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          'aria-hidden': 'true',
          'data-icon': name,
        },
      },
      h('path', { attrs: { d } })
    ),
  ])
);
