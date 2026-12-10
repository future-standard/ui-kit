import type { SortingState, TableInstance } from '@future-standard-ui/table-core';
import { act, render } from '@testing-library/react';
import { memo, useMemo, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Table } from './Table';
import { type User, userSchema, users } from './table.fixtures';
import { useTable } from './useTable';

describe('useTable', () => {
  it('keeps its state across renders and re-renders on internal state changes', () => {
    const handles: TableInstance<User>[] = [];
    let renders = 0;

    function Probe({ data }: { data: User[] }) {
      renders += 1;
      const table = useTable<User>({ schema: userSchema, data });
      handles.push(table);
      return <span>{table.getRowModel().rows.length}</span>;
    }

    const { rerender, container } = render(<Probe data={users} />);
    expect(container.textContent).toBe('3');

    const before = renders;
    act(() => handles[0].toggleSort('name'));
    expect(renders).toBeGreaterThan(before);

    // New data: the sort set above is still there, because the instance behind the handle is kept.
    rerender(<Probe data={users.slice(0, 2)} />);
    expect(container.textContent).toBe('2');
    expect(handles[handles.length - 1].getState().sorting).toEqual([{ id: 'name', desc: false }]);
  });

  it('hands out the same handle until the table would draw differently', () => {
    const handles: TableInstance<User>[] = [];

    function Probe({ data, label }: { data: User[]; label: string }) {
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
    }

    const { rerender } = render(<Probe data={users} label='a' />);
    rerender(<Probe data={users} label='b' />);
    expect(handles[1]).toBe(handles[0]);

    // Controlled state changed.
    act(() => handles[0].toggleSort('name'));
    const sorted = handles[handles.length - 1];
    expect(sorted).not.toBe(handles[0]);
    expect(sorted.getState().sorting).toEqual([{ id: 'name', desc: false }]);

    // Data changed.
    rerender(<Probe data={users.slice(0, 1)} label='c' />);
    expect(handles[handles.length - 1]).not.toBe(sorted);
  });

  it('updates a memoised component that takes the table as a prop', () => {
    let instance: TableInstance<User> | undefined;
    const Count = memo(function Count({ table }: { table: TableInstance<User> }) {
      return <output>{table.getState().sorting.length}</output>;
    });

    function Screen() {
      const table = useTable<User>({ schema: userSchema, data: users });
      instance = table;
      return <Count table={table} />;
    }

    const { container } = render(<Screen />);
    expect(container.textContent).toBe('0');
    act(() => instance?.toggleSort('name'));
    expect(container.textContent).toBe('1');
  });

  // The React Compiler memoises like this automatically. Before the table handle followed the
  // table's version, a memoised subtree never learned that the table had changed.
  it('keeps memoised table parts in step with the table state', () => {
    let instance: TableInstance<User> | undefined;

    function Screen() {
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
    }

    const { container } = render(<Screen />);
    const names = () =>
      Array.from(container.querySelectorAll('tbody tr')).map(
        (row) => row.querySelector('[data-column="name"]')?.textContent
      );
    expect(names()).toEqual(['Ada', 'Grace', 'Linus']);

    act(() => instance?.toggleSort('name'));
    act(() => instance?.toggleSort('name'));
    expect(instance?.getState().sorting).toEqual([{ id: 'name', desc: true }]);
    expect(names()).toEqual(['Linus', 'Grace', 'Ada']);
  });
});
