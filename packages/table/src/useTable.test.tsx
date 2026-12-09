import type { TableInstance } from '@future-standard-ui/table-core';
import { act, render } from '@testing-library/react';
import { useMemo } from 'react';
import { describe, expect, it } from 'vitest';
import { Table } from './Table';
import { type User, userSchema, users } from './table.fixtures';
import { useTable } from './useTable';

describe('useTable', () => {
  it('keeps one instance across renders and re-renders on internal state changes', () => {
    const instances: TableInstance<User>[] = [];
    let renders = 0;

    function Probe({ data }: { data: User[] }) {
      renders += 1;
      const table = useTable<User>({ schema: userSchema, data });
      instances.push(table);
      return <span>{table.getRowModel().rows.length}</span>;
    }

    const { rerender, container } = render(<Probe data={users} />);
    expect(container.textContent).toBe('3');
    rerender(<Probe data={users.slice(0, 2)} />);
    expect(container.textContent).toBe('2');
    expect(new Set(instances).size).toBe(1);

    const before = renders;
    act(() => instances[0].toggleSort('name'));
    expect(renders).toBeGreaterThan(before);
    expect(instances[0].getState().sorting).toEqual([{ id: 'name', desc: false }]);
  });

  // Known defect, recorded so it cannot be forgotten: `useTable` returns one long-lived object
  // whose contents change, so a memoised subtree never learns that the table changed. The React
  // Compiler memoises like this automatically. Fixed in Phase 4 of the framework-free core plan
  // (snapshot state); when it is, this becomes a plain `it`.
  it.fails('keeps memoised table parts in step with the table state', () => {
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
