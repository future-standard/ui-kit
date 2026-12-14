import { describe, expect, it } from 'vitest';
import {
  compactAttributes,
  getCellAttributes,
  getHeaderCellAttributes,
  getRootAttributes,
  getRowAttributes,
  PARTS,
  resolveLayout,
} from './domContract';
import { buildRowModel } from './rowModel';
import { createInitialState } from './state';
import { cameraSchema, cameras } from './table.fixtures';

describe('getRootAttributes', () => {
  it('emits feature flags as presence attributes and enums as values', () => {
    expect(compactAttributes(getRootAttributes(cameraSchema, { status: 'loading' }))).toEqual({
      'data-ui': 'table',
      'data-layout': 'contained',
      'data-table-id': 'cameras',
      'data-density': 'normal',
      'data-appearance': 'open',
      'data-selection': 'multiple',
      'data-zebra': 'true',
      'data-expandable': 'true',
      'data-status': 'loading',
    });
  });

  it('says how the table sits on the page: open unless the schema asks for boxed', () => {
    expect(getRootAttributes(cameraSchema)['data-appearance']).toBe('open');
    const boxed = { ...cameraSchema, features: { appearance: 'boxed' as const } };
    expect(getRootAttributes(boxed)['data-appearance']).toBe('boxed');
  });

  it('emits the stacked breakpoint', () => {
    const stacked = { ...cameraSchema, features: { stacked: { below: 'md' as const } } };
    expect(getRootAttributes(stacked)['data-stacked-below']).toBe('md');
    expect(getRootAttributes(cameraSchema)['data-stacked-below']).toBeUndefined();
  });

  it('flags grouping and sticky group headers', () => {
    const grouped = {
      ...cameraSchema,
      features: { grouping: { by: 'route', stickyGroupHeader: true } },
    };
    const attrs = getRootAttributes(grouped);
    expect(attrs['data-grouped']).toBe('true');
    expect(attrs['data-sticky-group-header']).toBe('true');
    expect(getRootAttributes(cameraSchema)['data-sticky-group-header']).toBeUndefined();
  });

  it('omits selection when none and defaults status to idle', () => {
    const attrs = getRootAttributes({ rowKey: 'id', columns: [{ id: 'a', header: 'A' }] });
    expect(attrs['data-selection']).toBeUndefined();
    expect(attrs['data-status']).toBe('idle');
    expect(attrs['data-zebra']).toBeUndefined();
  });
});

describe('getHeaderCellAttributes', () => {
  const state = createInitialState(cameraSchema, { sorting: [{ id: 'name', desc: true }] });

  it('describes sortable, sorted columns with aria-sort', () => {
    const attrs = getHeaderCellAttributes(cameraSchema.columns[0], state);
    expect(attrs).toMatchObject({
      'data-ui': PARTS.headerCell,
      'data-column': 'name',
      'data-align': 'start',
      'data-emphasis': 'high',
      'data-pin': 'start',
      'data-sortable': 'true',
      'data-sort': 'desc',
      'aria-sort': 'descending',
    });
  });

  it('uses aria-sort="none" for sortable-but-unsorted and omits it for unsortable', () => {
    const km = getHeaderCellAttributes(cameraSchema.columns[2], state);
    expect(km['aria-sort']).toBe('none');
    expect(km['data-sort']).toBeUndefined();
    expect(km['data-align']).toBe('end');
    const route = getHeaderCellAttributes(cameraSchema.columns[1], state);
    expect(route['aria-sort']).toBeUndefined();
    expect(route['data-sortable']).toBeUndefined();
  });

  it('carries breakpoint visibility for CSS', () => {
    const status = getHeaderCellAttributes(cameraSchema.columns[3], state);
    expect(status['data-visible-from']).toBe('md');
  });
});

describe('getCellAttributes', () => {
  it('mirrors column attributes and adds the cell type', () => {
    const state = createInitialState(cameraSchema);
    expect(compactAttributes(getCellAttributes(cameraSchema.columns[2], state))).toEqual({
      'data-ui': PARTS.cell,
      role: 'cell',
      'data-column': 'kmPost',
      'data-align': 'end',
      'data-emphasis': 'normal',
      'data-cell-type': 'number',
      'data-label': 'KM Post',
    });
    expect(getCellAttributes(cameraSchema.columns[1], state)['data-cell-type']).toBe('text');
  });
});

describe('resolveLayout', () => {
  const plain = { rowKey: 'id', columns: [{ id: 'name', header: 'Name' }] };
  const sticky = { ...plain, features: { stickyHeader: true } };
  const stickyGroups = {
    ...plain,
    features: { grouping: { by: 'name', stickyGroupHeader: true } },
  };

  it('is contained unless something has to stick to the page', () => {
    expect(resolveLayout(plain)).toBe('contained');
    expect(resolveLayout(sticky)).toBe('page');
    expect(resolveLayout(stickyGroups)).toBe('page');
  });

  it('keeps a table with a height of its own contained: its header sticks inside it', () => {
    expect(resolveLayout(sticky, { maxHeight: '320px' })).toBe('contained');
  });

  it('takes the layout it is told', () => {
    expect(resolveLayout(sticky, { layout: 'contained' })).toBe('contained');
    expect(resolveLayout(plain, { layout: 'page' })).toBe('page');
  });
});

describe('getRowAttributes', () => {
  it('exposes key, index, selection, expansion and consumer hints', () => {
    const state = createInitialState(cameraSchema, { rowSelection: { '3': true } });
    const model = buildRowModel(cameras, cameraSchema, state);
    const attrs = getRowAttributes(model.rows[0], cameraSchema, {
      tone: 'warning',
      state: 'pending',
    });
    expect(compactAttributes(attrs)).toEqual({
      'data-ui': PARTS.row,
      role: 'row',
      'data-key': '3',
      'data-index': '0',
      'data-selected': 'true',
      'data-tone': 'warning',
      'data-state': 'pending',
      'aria-selected': 'true',
      'aria-expanded': 'false',
    });
  });

  it('announces no row as expandable when the table has no drawer content', () => {
    const state = createInitialState(cameraSchema, { expanded: { '3': true } });
    const [row] = buildRowModel(cameras, cameraSchema, state).rows;
    expect(row.canExpand).toBe(true);

    const withContent = compactAttributes(getRowAttributes(row, cameraSchema));
    expect(withContent['aria-expanded']).toBe('true');
    expect(withContent['data-expanded']).toBe('true');

    const without = compactAttributes(getRowAttributes(row, cameraSchema, { hasDrawer: false }));
    expect(without['aria-expanded']).toBeUndefined();
    expect(without['data-expanded']).toBeUndefined();
  });

  it('omits aria-selected / aria-expanded when the features are off', () => {
    const plain = { rowKey: 'id', columns: [{ id: 'name', header: 'Name' }] };
    const model = buildRowModel(cameras, plain, createInitialState(plain));
    const attrs = getRowAttributes(model.rows[0], plain);
    expect(attrs['aria-selected']).toBeUndefined();
    expect(attrs['aria-expanded']).toBeUndefined();
  });
});

describe('compactAttributes', () => {
  it('drops undefined values', () => {
    expect(compactAttributes({ a: '1', b: undefined })).toEqual({ a: '1' });
  });
});
