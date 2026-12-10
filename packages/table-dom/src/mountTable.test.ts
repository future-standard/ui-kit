import { PARTS, type TableSchema } from '@future-standard-ui/table-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountTable } from './mountTable';

type User = { id: string; name: string; role: string };

const users: User[] = [
  { id: 'u1', name: 'Grace', role: 'viewer' },
  { id: 'u2', name: 'Ada', role: 'admin' },
  { id: 'u3', name: 'Linus', role: 'viewer' },
];

const schema: TableSchema = {
  rowKey: 'id',
  features: { selection: 'multiple', expandable: true },
  columns: [
    { id: 'name', header: 'Name', sortable: true },
    { id: 'role', header: 'Role', cell: { type: 'tag' } },
  ],
};

const part = (name: string) => `[data-ui="${name}"]`;

const setup = () => {
  const container = document.createElement('div');
  document.body.append(container);
  return container;
};

const names = (container: Element) =>
  Array.from(container.querySelectorAll('tbody tr[data-key]')).map(
    (row) => row.querySelector('[data-column="name"]')?.textContent
  );

afterEach(() => {
  document.body.replaceChildren();
});

describe('mountTable', () => {
  it('draws the table and re-sorts in place, keeping focus on the sort button', () => {
    const container = setup();
    mountTable<User>(container, { schema, data: users, clientSorting: true });
    expect(names(container)).toEqual(['Grace', 'Ada', 'Linus']);

    const rowsBefore = new Map(
      Array.from(container.querySelectorAll('tbody tr')).map((row) => [
        row.getAttribute('data-key'),
        row,
      ])
    );
    const sort = container.querySelector<HTMLElement>(part(PARTS.sortButton));
    sort?.focus();
    sort?.click();

    expect(names(container)).toEqual(['Ada', 'Grace', 'Linus']);
    expect(document.activeElement).toBe(sort);
    for (const row of Array.from(container.querySelectorAll('tbody tr'))) {
      expect(row).toBe(rowsBefore.get(row.getAttribute('data-key')));
    }
  });

  it('reports selection and shows it; select-all goes indeterminate', () => {
    const container = setup();
    const onRowSelectionChange = vi.fn();
    mountTable<User>(container, { schema, data: users, onRowSelectionChange });
    container.querySelectorAll<HTMLInputElement>(part(PARTS.selectRow))[1].click();
    expect(onRowSelectionChange).toHaveBeenCalledWith({ u2: true });
    const all = container.querySelector(part(PARTS.selectAll)) as HTMLInputElement;
    expect(all.indeterminate).toBe(true);
    expect(container.querySelector('tr[data-key="u2"]')?.getAttribute('aria-selected')).toBe(
      'true'
    );
  });

  it('draws drawers, row hints and custom cells from plain functions, strings and DOM nodes', () => {
    const container = setup();
    mountTable<User>(container, {
      schema,
      data: users,
      initialState: { expanded: { u1: true } },
      getRowHints: (row) => (row.original.role === 'admin' ? { tone: 'info' } : undefined),
      renderDrawer: (row) => {
        const box = document.createElement('section');
        box.textContent = `About ${row.original.name}`;
        return box;
      },
      cells: { tag: ({ value }) => `#${String(value)}` },
    });
    expect(container.querySelector(part(PARTS.drawer))?.textContent).toBe('About Grace');
    expect(container.querySelector('tr[data-key="u2"]')?.getAttribute('data-tone')).toBe('info');
    expect(container.querySelector('tr[data-key="u2"] [data-column="role"]')?.textContent).toBe(
      '#admin'
    );
  });

  it('updates from new options and cleans up on destroy', () => {
    const container = setup();
    const mounted = mountTable<User>(container, {
      schema,
      data: users,
      slots: { empty: 'Nobody' },
    });
    mounted.update({ data: [] });
    expect(container.querySelector(part(PARTS.status))?.textContent).toBe('Nobody');
    mounted.update({ slots: { empty: 'No users' } });
    expect(container.querySelector(part(PARTS.status))?.textContent).toBe('No users');
    mounted.destroy();
    expect(container.childNodes.length).toBe(0);
  });
});
