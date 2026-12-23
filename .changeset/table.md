---
'@future-standard-ui/table': minor
'@future-standard-ui/theme': minor
'@future-standard-ui/ui-kit': minor
---

**Table (new).** `@future-standard-ui/table`: the schema-driven `DataTable`, the parts it is made
of (`Table.Root` … `Table.Cell`), `useTable`, and the 16 standard cells (`createTableCells`). A
table is described by a JSON schema: columns, sorting, selection, expandable rows with a drawer,
grouped rows, header groups, pinned columns, sticky headers, density, the open (default) and
boxed appearances, columns that show by width, and rows that stack into cards in a narrow
container (on by default below `md`; `stacked: false` keeps them rows). Its rules and
calculations are also on their own, with no React, as `@future-standard-ui/table/core`, and
the packages carry their types.

- Row lines: a column's `divider` decides whether it draws the line under its row. In the open
  appearance, picture columns before the first text column draw none.
- `activeRowKey` marks the row open elsewhere on the screen, in a side panel or a quick view
  (`aria-current`). Ticked rows have a tint of their own.
- A pending or disabled row (`getRowHints`) dims its text, in every cell.
- A thumbnail whose picture does not load shows the placeholder, with the screen's `no-image`
  icon.

**Theme.** Colour and size tokens for the table (`--table-*`): one set of sizes per density,
and where the open and boxed appearances differ, a token for each (`--table-open-row-background`,
`--table-boxed-row-background`), with the row states. The table reads them into its own values,
`--_<thing>` (`--_row-height`, `--_row-background`), which a product sets on one table in
`@layer overrides`; every part of the table and its cells has a `data-ui` name.

**UI kit.** Re-exports the table.
