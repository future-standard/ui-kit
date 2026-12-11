/**
 * What the table's stories cannot check.
 *
 * What a table draws and what a click does is checked by its stories in both forms
 * (`Table.stories.tsx`, recorded in `baselines/`). These tests cover what belongs to React only:
 * React nodes as content, state held in React, and the root element's own props.
 */
import type { SortingState } from '@future-standard-ui/table-core';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CellRenderers } from './context';
import { DataTable } from './DataTable';
import { type User, userSchema, users } from './table.fixtures';

const rows = () => screen.getAllByRole('row').filter((r) => r.dataset.ui === 'table-row');
const headerCells = () => screen.getAllByRole('columnheader');

describe('DataTable, in React', () => {
  it('takes React nodes for a cell, a drawer and a slot', () => {
    const cells: CellRenderers<User> = {
      date: ({ value }) => <em data-testid='date'>{value ? String(value) : 'never'}</em>,
    };
    const { rerender } = render(
      <DataTable
        schema={{ ...userSchema, features: { expandable: true } }}
        data={users}
        cells={cells}
        renderDrawer={(row) => <div>Details for {row.original.name}</div>}
      />
    );
    expect(screen.getAllByTestId('date')[0].closest('td')).toHaveAttribute(
      'data-column',
      'lastLogin'
    );

    fireEvent.click(screen.getAllByLabelText('Expand row')[0]);
    expect(screen.getByText('Details for Ada').closest('tr')).toHaveAttribute(
      'data-ui',
      'table-drawer'
    );

    rerender(
      <DataTable schema={userSchema} data={[]} slots={{ empty: <strong>Nothing here</strong> }} />
    );
    expect(screen.getByText('Nothing here').tagName).toBe('STRONG');
  });

  it('is controlled by state held in React, and does not reorder the data itself', () => {
    const onSortingChange = vi.fn();
    const Controlled = () => {
      const [sorting, setSorting] = useState<SortingState>([]);
      return (
        <DataTable
          schema={userSchema}
          data={users}
          state={{ sorting }}
          onSortingChange={(next) => {
            onSortingChange(next);
            setSorting(next);
          }}
        />
      );
    };
    render(<Controlled />);
    const nameHeader = headerCells().find((h) => h.dataset.column === 'name') as HTMLElement;
    fireEvent.click(within(nameHeader).getByRole('button'));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: 'name', desc: false }]);
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    // The order of the rows is the screen's job (the server's, usually).
    expect(rows().map((r) => r.dataset.key)).toEqual(['u1', 'u2', 'u3']);
  });

  it('hides a column through controlled state', () => {
    render(
      <DataTable schema={userSchema} data={users} state={{ columnVisibility: { role: false } }} />
    );
    const headers = headerCells().filter((h) => h.dataset.ui === 'table-header-cell');
    expect(headers.map((h) => h.dataset.column)).toEqual(['name', 'logins', 'lastLogin']);
    expect(within(rows()[0]).getAllByRole('cell')).toHaveLength(3);
  });

  it('forwards root props and className', () => {
    render(<DataTable schema={userSchema} data={users} className='custom' id='my-table' />);
    const root = document.getElementById('my-table');
    expect(root).toHaveAttribute('data-ui', 'table');
    expect(root?.className).toContain('custom');
  });
});
