/**
 * The table's state, as `useTable` holds it: what the table keeps for itself, what the screen
 * controls, what is reported, and when what it returns changes.
 *
 * The rules the hook calls (the next sort after a click, what "select all" means) are tested
 * without React, beside them in `core/`.
 */
import { act, render, renderHook } from '@testing-library/react';
import { memo, useMemo, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SchemaError,
  type SortingState,
  type TableHandle,
  type TableOptions,
  type TableSchema,
} from './core';
import { type Camera, cameraSchema, cameras } from './core/table.fixtures';
import { Table } from './Table';
import { type User, userSchema, users } from './table.fixtures';
import { useTable } from './useTable';

const make = (overrides: Partial<TableOptions<Camera>> = {}) =>
  renderHook((props: TableOptions<Camera>) => useTable<Camera>(props), {
    initialProps: { schema: cameraSchema, data: cameras, ...overrides },
  });

afterEach(() => vi.restoreAllMocks());

describe('useTable', () => {
  it('checks the schema when it is first given, and again when it is replaced', () => {
    // React reports an error thrown while rendering; that is expected here.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => make({ schema: { columns: [] } as never, data: [] })).toThrow(SchemaError);

    const { rerender } = make();
    expect(() => rerender({ schema: { rowKey: '', columns: [] }, data: cameras })).toThrow(
      SchemaError
    );
  });

  it('starts from the schema and initialState', () => {
    const { result } = make({ initialState: { sorting: [{ id: 'name', desc: false }] } });
    expect(result.current.state.columnPinning).toEqual({ start: ['name'], end: [] });
    expect(result.current.state.sorting).toEqual([{ id: 'name', desc: false }]);
  });

  describe('state the table keeps for itself', () => {
    it('sorts only sortable columns', () => {
      const { result } = make();
      const before = result.current;

      act(() => result.current.toggleSort('route')); // not sortable
      expect(result.current.state.sorting).toEqual([]);
      expect(result.current).toBe(before);

      act(() => result.current.toggleSort('name'));
      expect(result.current.state.sorting).toEqual([{ id: 'name', desc: false }]);
      act(() => result.current.toggleSort('name'));
      expect(result.current.state.sorting).toEqual([{ id: 'name', desc: true }]);
    });

    it('throws for unknown columns', () => {
      const { result } = make();
      expect(() => result.current.toggleSort('nope')).toThrow(/Unknown column "nope"/);
    });

    it('selects rows, and all rows, with a summary', () => {
      const { result } = make();
      expect(result.current.selection).toBe('none');
      act(() => result.current.toggleRowSelected('1'));
      expect(Object.keys(result.current.state.rowSelection)).toEqual(['1']);
      expect(result.current.selection).toBe('some');
      act(() => result.current.toggleAllRowsSelected());
      expect(result.current.selection).toBe('all');
      expect(result.current.rows.every((row) => row.isSelected)).toBe(true);
      act(() => result.current.toggleAllRowsSelected());
      expect(result.current.selection).toBe('none');
    });

    it('builds a second change in the same event on the first', () => {
      const { result } = make();
      act(() => {
        result.current.toggleRowSelected('1');
        result.current.toggleRowSelected('2');
      });
      expect(Object.keys(result.current.state.rowSelection)).toEqual(['1', '2']);
    });

    it('ignores select-all when selection is not multiple', () => {
      const { result } = make({ schema: { ...cameraSchema, features: { selection: 'single' } } });
      act(() => result.current.toggleAllRowsSelected(true));
      expect(Object.keys(result.current.state.rowSelection)).toEqual([]);
      act(() => result.current.toggleRowSelected('1'));
      act(() => result.current.toggleRowSelected('2'));
      expect(Object.keys(result.current.state.rowSelection)).toEqual(['2']);
    });

    it('opens rows only when the feature is on', () => {
      const { result } = make();
      act(() => result.current.toggleExpanded('1'));
      expect(result.current.rows.find((row) => row.key === '1')?.isExpanded).toBe(true);
      act(() => result.current.toggleExpanded('1'));
      expect(result.current.state.expanded).toEqual({});

      const off = make({ schema: { ...cameraSchema, features: {} } });
      act(() => off.result.current.toggleExpanded('1'));
      expect(off.result.current.state.expanded).toEqual({});
    });

    it('will not open a row that cannot expand, and still lets it be closed', () => {
      type Device = { id: string; name: string; status: 'online' | 'offline' };
      const devices: Device[] = [
        { id: 'a', name: 'Gate', status: 'online' },
        { id: 'b', name: 'Dock', status: 'offline' },
      ];
      const schema: TableSchema = {
        rowKey: 'id',
        columns: [{ id: 'name', header: 'Name' }],
        features: { expandable: { when: { accessor: 'status', not: 'offline' } } },
      };
      const onExpandedChange = vi.fn();
      const { result } = renderHook(() =>
        useTable<Device>({ schema, data: devices, onExpandedChange })
      );

      act(() => result.current.toggleExpanded('b'));
      act(() => result.current.toggleExpanded('b', true));
      expect(onExpandedChange).not.toHaveBeenCalled();

      act(() => result.current.toggleExpanded('a'));
      expect(onExpandedChange).toHaveBeenLastCalledWith({ a: true });

      // State from before the rule applied (a saved view, say) can be cleared.
      const stale = renderHook(() =>
        useTable<Device>({
          schema,
          data: devices,
          initialState: { expanded: { b: true } },
          onExpandedChange,
        })
      );
      act(() => stale.result.current.toggleExpanded('b'));
      expect(onExpandedChange).toHaveBeenLastCalledWith({});
    });

    it('collapses groups only when grouping is configured', () => {
      const grouped = make({
        schema: {
          ...cameraSchema,
          features: { ...cameraSchema.features, grouping: { by: 'route' } },
        },
      });
      act(() => grouped.result.current.toggleGroupCollapsed('R1'));
      expect(grouped.result.current.groups?.find((group) => group.key === 'R1')?.isCollapsed).toBe(
        true
      );

      const plain = make();
      act(() => plain.result.current.toggleGroupCollapsed('R1'));
      expect(plain.result.current.state.collapsedGroups).toEqual({});
    });

    it('sorts the rows itself when asked', () => {
      const { result } = make({ clientSorting: true });
      const counts = () => result.current.rows.map((row) => row.getValue('clipCount'));
      act(() => result.current.toggleSort('clipCount'));
      expect(counts()).toEqual([0, 4, 12]);
      act(() => result.current.toggleSort('clipCount'));
      expect(counts()).toEqual([12, 4, 0]);
    });
  });

  describe('state the screen controls', () => {
    it('reports a change and waits to be given the new value', () => {
      const onSortingChange = vi.fn<(sorting: SortingState) => void>();
      const onStateChange = vi.fn();
      const props = { schema: cameraSchema, data: cameras, onSortingChange, onStateChange };
      const { result, rerender } = renderHook(
        (given: TableOptions<Camera>) => useTable<Camera>(given),
        { initialProps: { ...props, state: { sorting: [] as SortingState } } }
      );

      act(() => result.current.toggleSort('name'));
      expect(onSortingChange).toHaveBeenCalledWith([{ id: 'name', desc: false }]);
      expect(onStateChange).toHaveBeenCalledWith(
        expect.objectContaining({ sorting: [{ id: 'name', desc: false }] })
      );
      // Still [] until the screen passes the new value back.
      expect(result.current.state.sorting).toEqual([]);

      rerender({ ...props, state: { sorting: [{ id: 'name', desc: false }] } });
      expect(result.current.state.sorting).toEqual([{ id: 'name', desc: false }]);
    });

    it('mixes slices the screen controls with slices the table keeps', () => {
      const onRowSelectionChange = vi.fn();
      const { result } = make({ state: { rowSelection: { '1': true } }, onRowSelectionChange });
      act(() => result.current.toggleSort('name'));
      expect(result.current.state.sorting).toEqual([{ id: 'name', desc: false }]);
      act(() => result.current.toggleRowSelected('2'));
      expect(onRowSelectionChange).toHaveBeenCalledWith({ '1': true, '2': true });
      expect(result.current.state.rowSelection).toEqual({ '1': true });
    });

    it('follows the hidden and pinned columns the screen passes', () => {
      const { result, rerender } = make();
      const ids = () => result.current.columns.map((column) => column.id);
      expect(ids()).toContain('status');
      expect(result.current.headerGroups.find((g) => g.title === 'Location')?.span).toBe(2);

      rerender({
        schema: cameraSchema,
        data: cameras,
        state: { columnVisibility: { status: false, route: false } },
      });
      expect(ids()).not.toContain('status');
      expect(result.current.headerGroups.find((g) => g.title === 'Location')?.span).toBe(1);

      rerender({
        schema: cameraSchema,
        data: cameras,
        state: { columnPinning: { start: [], end: ['lastSeen'] } },
      });
      expect(ids().at(-1)).toBe('lastSeen');
    });
  });

  describe('what is worked out from the state', () => {
    it('follows new data and a new status', () => {
      const { result, rerender } = make({ status: 'loading' });
      expect(result.current.rootAttributes['data-status']).toBe('loading');
      expect(result.current.status).toBe('loading');

      rerender({ schema: cameraSchema, data: cameras.slice(0, 1), status: 'idle' });
      expect(result.current.rows).toHaveLength(1);
      expect(result.current.rootAttributes['data-status']).toBe('idle');

      // No status given and no rows: the table shows itself as empty.
      rerender({ schema: cameraSchema, data: [] });
      expect(result.current.status).toBe('empty');
    });

    it('keeps the same state, rows and columns while their inputs are unchanged', () => {
      const { result, rerender } = make({ state: { sorting: [] } });
      const state = result.current.state;
      const rows = result.current.rows;
      const columns = result.current.columns;

      rerender({ schema: cameraSchema, data: cameras, state: { sorting: state.sorting } });
      expect(result.current.state).toBe(state);
      expect(result.current.rows).toBe(rows);

      // Selecting a row changes the rows, and leaves the columns alone.
      act(() => result.current.toggleRowSelected('1'));
      expect(result.current.state).not.toBe(state);
      expect(result.current.rows).not.toBe(rows);
      expect(result.current.columns).toBe(columns);
    });

    it('keeps the pin layout, and ignores pins in the page layout', () => {
      const schema: TableSchema = {
        rowKey: 'id',
        columns: [
          { id: 'code', header: 'ID', pin: 'start', width: '64px' },
          { id: 'name', header: 'Name', pin: 'start' },
          { id: 'a', header: 'A' },
          { id: 'more', header: 'More', pin: 'end', width: '48px' },
        ],
      };
      const { result, rerender } = renderHook((props: TableOptions<unknown>) => useTable(props), {
        initialProps: { schema, data: [] } as TableOptions<unknown>,
      });
      const layout = result.current.pinLayout;
      rerender({ schema, data: [] });
      expect(result.current.pinLayout).toBe(layout);
      expect(result.current.pinLayout.get('name')?.edge).toBe(true);
      expect(result.current.getHeaderCellAttributes('name')['data-pin-edge']).toBe('true');

      rerender({ schema, data: [], layout: 'page' });
      expect(result.current.pinLayout.size).toBe(0);
      expect(result.current.getCellAttributes('name')['data-pin']).toBe('start');
      expect(result.current.getCellAttributes('name')['data-pin-edge']).toBeUndefined();
      expect(result.current.rootAttributes['data-layout']).toBe('page');
    });

    it('gives each part its attributes from the state as it stands', () => {
      const { result } = make();
      act(() => result.current.toggleSort('name'));
      expect(result.current.getHeaderCellAttributes('name')['aria-sort']).toBe('ascending');
      expect(result.current.getCellAttributes('kmPost')['data-align']).toBe('end');
      const row = result.current.rows[0];
      expect(result.current.getRowAttributes(row, { tone: 'muted' })['data-tone']).toBe('muted');
    });
  });

  describe('what it returns', () => {
    it('keeps its state across renders', () => {
      const handles: TableHandle<User>[] = [];
      const Probe = ({ data }: { data: User[] }) => {
        const table = useTable<User>({ schema: userSchema, data });
        handles.push(table);
        return <span>{table.rows.length}</span>;
      };

      const { rerender, container } = render(<Probe data={users} />);
      expect(container.textContent).toBe('3');
      act(() => handles[0].toggleSort('name'));

      // New data: the sort set above is still there.
      rerender(<Probe data={users.slice(0, 2)} />);
      expect(container.textContent).toBe('2');
      expect(handles[handles.length - 1].state.sorting).toEqual([{ id: 'name', desc: false }]);
    });

    it('is the same until the table would draw differently', () => {
      const handles: TableHandle<User>[] = [];
      const Probe = ({ data, label }: { data: User[]; label: string }) => {
        const [sorting, setSorting] = useState<SortingState>([]);
        // A fresh `state` object and a fresh handler on every render, as screens usually write them.
        const table = useTable<User>({
          schema: userSchema,
          data,
          state: { sorting },
          onSortingChange: (next) => setSorting(next),
        });
        handles.push(table);
        return <span>{label}</span>;
      };

      const { rerender } = render(<Probe data={users} label='a' />);
      rerender(<Probe data={users} label='b' />);
      expect(handles[1]).toBe(handles[0]);

      // State the screen controls changed.
      act(() => handles[0].toggleSort('name'));
      const sorted = handles[handles.length - 1];
      expect(sorted).not.toBe(handles[0]);
      expect(sorted.state.sorting).toEqual([{ id: 'name', desc: false }]);

      // Data changed.
      rerender(<Probe data={users.slice(0, 1)} label='c' />);
      expect(handles[handles.length - 1]).not.toBe(sorted);
    });

    it('updates a memoised component that takes the table as a prop', () => {
      let instance: TableHandle<User> | undefined;
      const Count = memo(({ table }: { table: TableHandle<User> }) => (
        <output>{table.state.sorting.length}</output>
      ));
      const Screen = () => {
        const table = useTable<User>({ schema: userSchema, data: users });
        instance = table;
        return <Count table={table} />;
      };

      const { container } = render(<Screen />);
      expect(container.textContent).toBe('0');
      act(() => instance?.toggleSort('name'));
      expect(container.textContent).toBe('1');
    });

    // The React Compiler memoises like this automatically.
    it('keeps memoised table parts in step with the table', () => {
      let instance: TableHandle<User> | undefined;
      const Screen = () => {
        const table = useTable<User>({ schema: userSchema, data: users, clientSorting: true });
        instance = table;
        const parts = useMemo(
          () => (
            <Table.Element>
              <Table.Head />
              <Table.Body />
            </Table.Element>
          ),
          []
        );
        return <Table.Root table={table}>{parts}</Table.Root>;
      };

      const { container } = render(<Screen />);
      const names = () =>
        Array.from(container.querySelectorAll('tbody tr')).map(
          (row) => row.querySelector('[data-column="name"]')?.textContent
        );
      expect(names()).toEqual(['Ada', 'Grace', 'Linus']);

      act(() => instance?.toggleSort('name'));
      act(() => instance?.toggleSort('name'));
      expect(instance?.state.sorting).toEqual([{ id: 'name', desc: true }]);
      expect(names()).toEqual(['Linus', 'Grace', 'Ada']);
    });
  });
});
