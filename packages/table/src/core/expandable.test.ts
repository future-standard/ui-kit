import { describe, expect, it, vi } from 'vitest';
import { evaluateCondition } from './conditions';
import { getHeaderCellAttributes, getRowAttributes } from './domContract';
import { canRowExpand, type TableSchema } from './schema';
import { createTable } from './table';
import { validateSchema } from './validate';

type Camera = { id: string; name: string; status: 'online' | 'offline'; clips: number };

const cameras: Camera[] = [
  { id: 'a', name: 'Gate', status: 'online', clips: 3 },
  { id: 'b', name: 'Dock', status: 'offline', clips: 0 },
];

const schema = (expandable: unknown): TableSchema => ({
  rowKey: 'id',
  columns: [{ id: 'name', header: 'Name' }],
  // Cast so the validation test can pass shapes the type forbids.
  features: { expandable: expandable as NonNullable<TableSchema['features']>['expandable'] },
});

const onlineOnly = schema({ when: { accessor: 'status', not: 'offline' } });

describe('evaluateCondition', () => {
  it('supports equals, not, in, truthy, and plain truthiness', () => {
    const row = cameras[0];
    expect(evaluateCondition(undefined, row)).toBe(true);
    expect(evaluateCondition({ accessor: 'status', equals: 'online' }, row)).toBe(true);
    expect(evaluateCondition({ accessor: 'status', not: 'online' }, row)).toBe(false);
    expect(evaluateCondition({ accessor: 'status', in: ['offline', 'online'] }, row)).toBe(true);
    expect(evaluateCondition({ accessor: 'clips', truthy: false }, row)).toBe(false);
    expect(evaluateCondition({ accessor: 'clips' }, cameras[1])).toBe(false);
  });
});

describe('features.expandable', () => {
  it('lets every row expand when true, none when off, and only matching rows with a condition', () => {
    expect(cameras.map((row) => canRowExpand(schema(true), row))).toEqual([true, true]);
    expect(cameras.map((row) => canRowExpand(schema(false), row))).toEqual([false, false]);
    expect(cameras.map((row) => canRowExpand(schema({}), row))).toEqual([true, true]);
    expect(cameras.map((row) => canRowExpand(onlineOnly, row))).toEqual([true, false]);
  });

  it('marks rows in the row model and never reports a row that cannot expand as open', () => {
    const table = createTable<Camera>({
      schema: onlineOnly,
      data: cameras,
      initialState: { expanded: { a: true, b: true } },
    });
    const [gate, dock] = table.getRowModel().rows;
    expect([gate.canExpand, gate.isExpanded]).toEqual([true, true]);
    expect([dock.canExpand, dock.isExpanded]).toEqual([false, false]);
  });

  it('ignores a request to open a row that cannot expand, and still lets it be closed', () => {
    const onExpandedChange = vi.fn();
    const table = createTable<Camera>({ schema: onlineOnly, data: cameras, onExpandedChange });

    table.toggleExpanded('b');
    table.toggleExpanded('b', true);
    expect(onExpandedChange).not.toHaveBeenCalled();

    table.toggleExpanded('a');
    expect(onExpandedChange).toHaveBeenLastCalledWith({ a: true });

    // State from before the rule applied (a saved view, say) can be cleared.
    const stale = createTable<Camera>({
      schema: onlineOnly,
      data: cameras,
      initialState: { expanded: { b: true } },
      onExpandedChange,
    });
    stale.toggleExpanded('b');
    expect(onExpandedChange).toHaveBeenLastCalledWith({});
  });

  it('announces only expandable rows as expandable, and disables the toggle on the others', () => {
    const table = createTable<Camera>({ schema: onlineOnly, data: cameras });
    const [gate, dock] = table.getRowModel().rows;

    expect(getRowAttributes(gate, onlineOnly)['aria-expanded']).toBe('false');
    expect(getRowAttributes(dock, onlineOnly)['aria-expanded']).toBeUndefined();

    // What the toggle is drawn as (disabled on the row that cannot expand) is recorded by the
    // table's `selection-expansion` story.
    expect(gate.canExpand).toBe(true);
    expect(dock.canExpand).toBe(false);
  });

  it('validates the shape', () => {
    expect(validateSchema(schema(true))).toEqual([]);
    expect(validateSchema(onlineOnly)).toEqual([]);
    expect(validateSchema(schema('yes')).map((issue) => issue.path)).toEqual([
      'features.expandable',
    ]);
    expect(validateSchema(schema({ when: { equals: 1 } })).map((issue) => issue.path)).toEqual([
      'features.expandable.when',
    ]);
  });
});

describe('header cells', () => {
  it('carry the cell type of their column, so a header can be styled to match its column', () => {
    const withIcon: TableSchema = {
      rowKey: 'id',
      columns: [
        { id: 'kind', header: '', cell: { type: 'icon' } },
        { id: 'name', header: 'Name' },
      ],
    };
    const state = { sorting: [], columnPinning: { start: [], end: [] } };
    expect(getHeaderCellAttributes(withIcon.columns[0], state)['data-cell-type']).toBe('icon');
    expect(getHeaderCellAttributes(withIcon.columns[1], state)['data-cell-type']).toBe('text');
  });

  it('reject an unknown appearance', () => {
    const bad = { ...schema(true), features: { appearance: 'floating' } } as unknown as TableSchema;
    expect(validateSchema(bad).map((issue) => issue.path)).toEqual(['features.appearance']);
  });
});
