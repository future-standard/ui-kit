# Using the kit alongside the V3 kit: what the CCTV test found

The kit is meant to be adopted one component at a time, inside products that keep scorer-ui-kit
(V3) for everything else. To see what that takes, the table was swapped into a real product:
the Cameras, Clips and Snapshots lists of the CCTV product, from December 2026.

These are working notes, kept as the test goes: every conflict met and every concession made,
with its cause and the action it points to. When the test is over they are to be summed up as
advice for products adopting the kit, and actions for the kit, in the guides.

## How the test is run

- A local branch of the CCTV product, `experiment/ui-kit-alongside`. It is an experiment and is never
  pushed.
- **The product as it is, with only the tables changed.** The UI's dev server runs against its
  usual backend, and is used signed in with a real account. Nothing else is stood in for: an
  early attempt that ran on sample data with a stand-in user hid most of the menu and broke the
  links, and was not the product. Every other view, the menu and the routes are unchanged.
- **Proven, not assumed.** The computed style and position of every element outside the tables
  is compared, in light and dark, with the same screen without the kit. The result for the
  current branch: no difference, across about 280 elements.
- The kit is installed from packed files (`pnpm pack`), since it is not published.

## Conflicts and concessions

| # | What happened | Cause | What the test did | Action |
|---|---|---|---|---|
| 1 | The packages could not be imported with types. | The build did not emit declarations, and the table's `./core` entry resolved to a file that hid its exports from projects using `allowJs`. | — | **Done** in the kit: declarations are emitted, and `./core` is `dist/core/index.js`. |
| 2 | In dark mode the product's menu logo sat on white boxes. | The theme sets `color-scheme` on `.light-theme` / `.dark-theme`, the product's own class names. The browser then paints the logo's embedded SVG on white. | Imported only the theme's custom properties, and gave the colour scheme to the tables alone (`[data-ui='table']`). | The theme should offer a tokens-only import, and set `color-scheme` on the kit's components rather than on a page-wide class. |
| 3 | V3's text became about 1–2px narrower. | The theme declares its own Lato (one face covering weights 100–900), which wins over the product's four Lato weights, including at weights the product has no face for. | Same as 2: no theme fonts. The tables use the product's fonts. | Fonts belong in a separate import a product opts into. Products alongside V3 keep their own. |
| 4 | The theme brings page-wide rules: `body` font, colour and background; `html`, `body` and `#root` sizes; `box-sizing` on everything. | The theme was written for a page the kit owns. | Same as 2. V3's own global styles happened to win where these overlapped, which depends on stylesheet order. | Same import split: the page-wide rules in their own file. |
| 5 | The theme package is 2.5 MB. | Fonts are embedded in its CSS. | — | Ship fonts as files, or as the separate import in 3. |
| 6 | The Clips table scrolled sideways and hid the Actions column. | A column's `width` / `minWidth` is a hard minimum in the kit. V3 treats its `minWidth` loosely, so V3's minimums carried over add up to more than the page has. | Dropped the minimums carried over from V3. | Migration advice: do not carry V3's `minWidth` across; set widths only where a column needs one. Consider pinning actions to the end on narrow screens. |
| 7 | At 1440px wide neither table fits. | Content: two-line timestamps, long names, four actions. | — | V3 widens the whole page by 25px; the kit keeps the page still and scrolls inside the table. Decide which the kit wants, and whether actions stay in view. |
| 8 | Action buttons take more room than V3's (158px against about 110px for four). | The kit's action buttons are 32px targets; V3's are 16px icons. | — | **Decided** (Leonard, 2026-12-16): the action buttons keep their size. "The action icons are the right size." |
| 9 | A pending row was not dimmed. | The row's `data-state` sets a muted colour on the row, but every cell sets its own colour, so the row's does not reach the text. | The product dims those rows' cells itself. | **Done** in the kit (2026-12-22): a pending or disabled row points the text colour variables its cells read at the muted colour, so plain, strong, secondary and link text dim; status badges keep their tone. The product's own dimming can go. |
| 10 | A clip still being made could be selected. | There is no per-row "can be selected" rule (expandable rows have one: `when`). | The row is marked `data-state="pending"`; the product's CSS switches its checkbox off and its selection handler ignores it. | **Add to the kit**: `selection: { when: Condition }`, as for `expandable`. |
| 11 | Length showed `05:00`, where the product shows `00:05:00`; sizes were 1000-based `MB`, where the product's are 1024-based `mb`. | The `duration` and `bytes` cells have one format each. | The product passed its own text, and a `number` cell for the size. | Options on the cells: a clock format for `duration`; a binary base and a unit label for `bytes`. |
| 12 | Missing or failed pictures showed the browser's broken-image icon. | The `thumbnail` cell only handled an empty value. V3 checks the picture and draws "NO IMAGE"; it also retries once. | — | **Done** in the kit: a picture that fails to load is replaced by the placeholder block, which shows the screen's `no-image` icon (story: *Picture that fails to load*). A retry is not added. |
| 13 | A thumbnail click had to open the picture, or the camera browser. | The `thumbnail` cell has no action. | The product wraps the cell in a button. | Add an `action` option to `thumbnail`, as `link` has. |
| 14 | The screens hold sort and selection the V3 way: a sort id, a title and a direction; one row's callback, or all rows'. | Different state shapes from the kit's `SortingState` and `RowSelectionState`. | Small adapters in the product (`kitTable.tsx`). | Migration advice, with the adapters as an example in the table guide. |
| 15 | Visible differences from V3: link cells are link-coloured (V3: bold, dark); every sortable header shows a sort icon (V3: only the active one); select-all sits in the header row. | Kit design choices. | — | Review in the table pass; keep or change on purpose. |
| 16 | V3's icons went into the kit's cells unchanged. | The kit has no icon dependency; `icons` takes any React node. | — | Works as intended. Worth saying in the migration advice. |
| 17 | On the Cameras view, the rows flash into a different order for one or two frames as it loads, then settle. | **The screen, not the table.** When the camera list arrives, the screen stores it in the API's order and marks loading done, and sorts it in a later effect, so one frame shows the unsorted list. In development, StrictMode mounts the screen twice and its mount effect fetches again, so this repeats after the list has already appeared sorted. | Measured frame by frame with 8 and with 120 cameras: V3's table paints the same unsorted frames (30–45ms each, twice per load), so the kit's table is not the cause. | Advice for screens on any table: derive the rows shown during render (`useMemo` over the fetched list, the filters and the sort), never store an unsorted list and sort it in an effect. The kit's table draws exactly the rows it is given, in each render. |
| 18 | The plain JS kit copies the recorder and the stories unchanged. | The fallback in 12 added a recorder step (`fail`) and a story. | — | When the plain JS kit resumes, port before syncing: the thumbnail fallback (12), and `divider` (19), whose table has to pass each column's divider to the cell attributes, since the shared CSS no longer finds the picture columns itself. |
| 19 | Row lines ran under the thumbnail and icon columns, where V3 has none. | Not a schema setting: in the `open` appearance the table leaves out the line before the first text column, and it recognises picture columns by their cell type, `thumbnail` or `icon`. The product's clickable thumbnails (13) were registered under types of their own, so the table took them for text columns. | Registered the clickable thumbnails under the kit's own name, `thumbnail`, in each table's cells. | **Done** in the kit: the table decides in its core which columns draw the line (`getColumnsWithoutDivider`), and a column's `divider` overrides it (story: *Row lines*). The advice still holds: to change a standard cell, keep its standard name, since other treatments (an icon column's centring) follow the cell type. |
| 20 | Below a certain width the rows squeezed their columns rather than becoming cards. | The card layout (`features.stacked`) existed but was off unless a schema asked for it. | Switched on in the three tables, below `lg` (a table area under 960px). | **Done** in the kit: on by default below `md`; `stacked: false` switches it off, `{ below }` picks the breakpoint (Leonard: "on by default though we might end up switching it off for projects"). |
| 21 | Narrowing the window showed a loading state before the cards. | **Not the kit.** V3's `GlobalUI` draws a different layout below 1024px (a mobile navbar) and the page sits under different parents in the two, so React mounts the page again and the screen fetches its data again. Measured: the switch to cards (CSS only) kept the same table with no request; crossing 1024px made a new table and fetched the camera list twice more (StrictMode). V3's table reloads the same way. The Clips screen also refetches when it drops below 1536px while sorted by Created At, a column that only exists above that width. | — | For the V3 kit: `GlobalUI` should keep its content under one parent at every width. Nothing for this kit. |

## Cycles

The test runs in cycles: try the product, note what is found, fix the kit with a story and its
recording, pack it and install it in the product's branch, check again. It is done when a pass
finds nothing new. The process is step 11 of the
[component playbook](../playbooks/building-a-component.md).

| Cycle | Date | What was tried | Found | Changed in the kit |
|---|---|---|---|---|
| 1 | 2026-12-15 | The Cameras list, first on a page of its own, then in the real screen | 1–5 | Packaging (1) |
| 2 | 2026-12-16 | Clips and Snapshots too. Ran on sample data with a stand-in user, which was not the product and was withdrawn | 6–11, 13–16 | — |
| 3 | 2026-12-16 | The product as it runs, with the theme's tokens only. Nothing outside the tables changes, measured | (2–5 confirmed) | — |
| 4 | 2026-12-16 | Pictures that do not load; a flash on load | 12, 17 | No-image fallback (12) |
| 5 | 2026-12-16 | Row lines under the picture columns | 19 | `divider` (19) |
| 6 | 2026-12-16 | Narrow widths: cards rather than squeezed rows | 20 | Cards on by default (20) |

## To sum up when the test is over

- **For products adopting the kit:** a guide on using it alongside V3: what to import (tokens
  only), what to leave out, adapting sort and selection, widths, and deriving rows in render.
- **For the kit:** the actions above, done in the table pass, each with a story where it changes
  what the table draws.
