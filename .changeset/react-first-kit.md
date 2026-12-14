---
'@future-standard-ui/table': minor
'@future-standard-ui/button': minor
'@future-standard-ui/theme': minor
'@future-standard-ui/ui-kit': minor
---

**Table (new).** `@future-standard-ui/table`: the schema-driven `DataTable`, the parts it is made
of (`Table.Root` … `Table.Cell`), `useTable`, and the 16 standard cells (`createTableCells`). A
table is described by a JSON schema: columns, sorting, selection, expandable rows with a drawer,
grouped rows, header groups, pinned columns, sticky headers, density, the open and boxed
appearances, columns that show by width, and stacked cards on a narrow container. Its rules and
calculations are also on their own, with no React, as `@future-standard-ui/table/core`.

**Button.** `design` (was `variant`) with five designs, four sizes, an `icon` with
`iconPosition`, and `loading`. The icon and loading buttons are settings of `Button`, not
packages of their own.

**Theme.** Colour aliases and size tokens for the table and its cells (`--table-*`), including
one set of sizes per density and per appearance. `applyTheme` and `getThemeController` beside
`useThemeToggle`.

**UI kit.** Re-exports the table.
