import { describe, expect, it } from 'vitest';
import {
  getColumnPin,
  getColumnsWithoutDivider,
  getHeaderGroups,
  getVisibleColumns,
  hasHeaderGroups,
} from './columns';
import type { ColumnSchema, TableSchema } from './schema';
import { createInitialState } from './state';
import { cameraSchema } from './table.fixtures';

const ids = (columns: { id: string }[]) => columns.map((c) => c.id);

describe('getVisibleColumns', () => {
  it('keeps schema order and pins seeded from the schema', () => {
    const state = createInitialState(cameraSchema);
    expect(ids(getVisibleColumns(cameraSchema, state))).toEqual([
      'name',
      'route',
      'kmPost',
      'status',
      'clipCount',
      'lastSeen',
    ]);
  });

  it('moves pinned columns to the edges in pinning order', () => {
    const state = createInitialState(cameraSchema, {
      columnPinning: { start: ['kmPost', 'name'], end: ['route'] },
    });
    expect(ids(getVisibleColumns(cameraSchema, state))).toEqual([
      'kmPost',
      'name',
      'status',
      'clipCount',
      'lastSeen',
      'route',
    ]);
  });

  it('drops hidden columns, including pinned ones', () => {
    const state = createInitialState(cameraSchema, {
      columnVisibility: { name: false, status: false },
    });
    expect(ids(getVisibleColumns(cameraSchema, state))).toEqual([
      'route',
      'kmPost',
      'clipCount',
      'lastSeen',
    ]);
  });

  it('does not apply breakpoint visibility (that is CSS-driven)', () => {
    const state = createInitialState(cameraSchema);
    expect(ids(getVisibleColumns(cameraSchema, state))).toContain('lastSeen');
  });
});

describe('getColumnPin', () => {
  it('reads the runtime pin side', () => {
    const pinning = { start: ['a'], end: ['b'] };
    expect(getColumnPin('a', pinning)).toBe('start');
    expect(getColumnPin('b', pinning)).toBe('end');
    expect(getColumnPin('c', pinning)).toBeUndefined();
  });
});

describe('getHeaderGroups', () => {
  it('merges adjacent columns with the same group title', () => {
    const groups = getHeaderGroups(cameraSchema.columns);
    expect(groups.map((g) => [g.title, g.span])).toEqual([
      [undefined, 1],
      ['Location', 2],
      [undefined, 1],
      [undefined, 1],
      [undefined, 1],
    ]);
    expect(groups[1].columnIds).toEqual(['route', 'kmPost']);
  });

  it('does not merge equal titles that are not adjacent', () => {
    const columns = [
      { id: 'a', header: '', group: 'G' },
      { id: 'b', header: '' },
      { id: 'c', header: '', group: 'G' },
    ];
    expect(getHeaderGroups(columns).map((g) => g.span)).toEqual([1, 1, 1]);
  });

  it('hasHeaderGroups detects any group', () => {
    expect(hasHeaderGroups(cameraSchema.columns)).toBe(true);
    expect(hasHeaderGroups([{ id: 'a', header: 'A' }])).toBe(false);
  });
});

describe('getColumnsWithoutDivider', () => {
  const picture: ColumnSchema = { id: 'thumb', header: '', cell: { type: 'thumbnail' } };
  const icon: ColumnSchema = { id: 'kind', header: '', cell: { type: 'icon' } };
  const name: ColumnSchema = { id: 'name', header: 'Name' };
  const status: ColumnSchema = { id: 'status', header: 'Status', cell: { type: 'status' } };
  const without = (columns: ColumnSchema[], features?: TableSchema['features']) =>
    [...getColumnsWithoutDivider({ rowKey: 'id', columns, features }, columns)].sort();

  it('starts the line at the first text column in the open appearance', () => {
    expect(without([picture, icon, name, status])).toEqual(['kind', 'thumb']);
  });

  it('draws it under a picture column that comes after the first text column', () => {
    expect(without([name, picture, icon])).toEqual([]);
  });

  it('draws it under every column in the boxed appearance', () => {
    expect(without([picture, icon, name], { appearance: 'boxed' })).toEqual([]);
  });

  it('lets a column decide with divider, either way', () => {
    expect(without([{ ...picture, divider: true }, icon, name])).toEqual(['kind']);
    expect(without([picture, name, { ...status, divider: false }])).toEqual(['status', 'thumb']);
    expect(without([{ ...name, divider: false }], { appearance: 'boxed' })).toEqual(['name']);
  });

  it('follows the order the columns are drawn in', () => {
    const schema: TableSchema = { rowKey: 'id', columns: [name, picture] };
    expect([...getColumnsWithoutDivider(schema, [picture, name])]).toEqual(['thumb']);
  });
});
