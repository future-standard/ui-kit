import { type RowGroup, Table, type TableOptions, useTable } from '@future-standard-ui/table';

/**
 * A table composed from its parts, for a structure `DataTable` does not offer: one header, then
 * a body of its own for each site, under a row that names it.
 *
 * `useTable` holds the state and works out the rows. The parts draw them. A part given no
 * children draws its usual content, so only what differs from `DataTable` is written out.
 */
export const SiteSections = <TRow extends { site: string }>(options: TableOptions<TRow>) => {
  const table = useTable<TRow>(options);
  const sites = [...new Set(table.rows.map((row) => row.original.site))];

  return (
    <Table.Root table={table}>
      <Table.Scroll>
        <Table.Element>
          <Table.Head />
          {sites.map((site) => {
            const rows = table.rows.filter((row) => row.original.site === site);
            // The row that names a section is the part the grouping feature uses.
            const group: RowGroup<TRow> = { key: site, value: site, rows, isCollapsed: false };
            return (
              <Table.Body key={site}>
                <Table.GroupRow group={group} />
                {rows.map((row) => (
                  <Table.Row key={row.key} row={row} />
                ))}
              </Table.Body>
            );
          })}
        </Table.Element>
      </Table.Scroll>
    </Table.Root>
  );
};
