import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{d as t,f as n,k as r,p as i,u as a}from"./iframe-CF2-auOK.js";import{n as o,t as s}from"./RepoDoc-CHass0FH.js";var c;function l(){return(l=e((()=>{c=`# Tables in Figma — the generator, and how to use it

A table in Figma is built from **the same JSON schema that drives the table in code**. A script
in this repository, the generator, reads a schema and some sample rows and writes a second
script. An agent runs that second script inside Figma, where it assembles the table from the
kit's Figma components. Nobody builds a table cell by cell, and the design and the code cannot
describe two different tables.

| | |
|---|---|
| What it is for | Putting a real, editable table into a Figma file from a description of that table |
| What goes in | A table schema (JSON), sample rows (JSON), and optionally where to put the table |
| What comes out | A frame in Figma made of the kit's table components, filled with the sample rows |
| Who runs it | An agent that has the Figma tool. A designer asks for the table and reviews it |
| The command | \`pnpm figma:table <schema.json> <rows.json> --out out.js\` |
| Status | A working prototype, used on the kit's own file and on two product files. Limits are listed below |

Related: [schema quickstart](../components/table/schema-quickstart.md) (how to write a schema),
[schema reference](../components/table/schema.md),
[the record of what is in the Figma file](../figma/table-build-state.json),
[table plan](../plans/table.md) (the Figma track).

## Why a generator

Tables are hard to assemble in Figma: an instance cannot gain or lose columns, and a column's
width has to be edited cell by cell. A cleverer table component does not fix that. So the table
components in the Figma file are the vocabulary, and the assembly is done by a script from a
schema.

## The process

\`\`\`
Designer                              Agent                                    What you get
────────                              ─────                                    ────────────
1. A rough mockup: one or two         2. Reads the mockup: which cells, in     A table frame in Figma made
   example rows made from the            what order, any labels and widths.    of the real components, with
   Cell Content components,           3. Asks: what data is this, for which    widths, alignment and
   with a header row if wanted.          product, any values to show?          emphasis set, filled with
   Or: a description in words.        4. Writes the table schema (JSON).       sample data.
                                      5. Runs the generator, then runs its     The schema (JSON), which is
                                         script in Figma.                      also what the code takes.
                                      6. Checks the screenshot, hands back.
\`\`\`

The mockup is an input, never the deliverable. The generated frame is the deliverable, and a
designer can edit it by hand afterwards like any other frame.

## Before you start

- **The packages are built** (\`pnpm build\`). The generator loads the table's own rules from
  \`packages/table/dist/core/index.js\` and stops with a message if that file is missing.
- **The agent can reach Figma** with a tool that runs a script in a file (\`use_figma\`).
- **The kit's components exist in the file.** In the kit's own Figma file they are local. In a
  product's file the kit must be switched on as a library, and published with the components the
  table needs.
- **Read [the record of the Figma file](../figma/table-build-state.json) first.** It holds the
  file's address and the id of every component, variable and style the generator uses.

## The commands

### \`pnpm figma:table\`: build a table

\`\`\`bash
pnpm figma:table docs/figma/examples/cameras.schema.json docs/figma/examples/cameras.rows.json \\
  --out out.js
\`\`\`

It writes \`out.js\` and prints one line saying what it made (\`10 columns × 8 rows, header
groups\`), then any warnings. It does not talk to Figma. The agent then runs \`out.js\` in the
Figma file. That builds the table, takes a screenshot of it, and returns the ids of what it
made with any warnings.

| Option | What it does | When it is left out |
|---|---|---|
| \`--out <file>\` | Where to write the script | The script is printed |
| \`--limit <n>\` | How many of the rows to use | 8 |
| \`--name "<name>"\` | The name of the frame in Figma | \`Table / <schema id>\`, or the name the target file gives |
| \`--mode <Name>\` | The name of this table's set of column widths (see below) | The schema's \`id\` |
| \`--container <px>\` | Draw the table as it is in a space that wide: columns that show by width are kept or dropped, and below the table's stacking breakpoint (\`md\` unless \`features.stacked\` says otherwise) each row is a card | The full table |
| \`--target <file>\` | Put the table into a product's file at a given place, and hide the old table (see below) | The table goes on the kit file's Table page |
| \`--icons <file>\` | The list that maps icon names in the schema to icons in Figma | \`docs/figma/examples/icons.json\` |
| \`--locale\`, \`--time-zone\` | How numbers and dates are written | \`en-GB\`, \`Asia/Tokyo\` |
| \`--now <ISO time>\` | The time "3 hours ago" is counted from, so the same input always gives the same table | 2026-09-04 09:00 +09:00 |
| \`--active <row key>\` | Draw that row as the active one, the row open in a side panel (the table's \`activeRowKey\`) | No row is active |

An invalid schema stops the generator with the same messages the code gives
(\`columns[2].align: must be one of start, center, end\`).

### \`pnpm figma:icons\`: add icons to the file

\`\`\`bash
pnpm figma:icons --from docs/figma/examples/icons.json --out icons.js
pnpm figma:icons camera pencil ./my-icons/custom.svg --out icons.js
\`\`\`

The kit's icon set is Lucide. This writes a script that creates an \`Icon/<name>\` component on
the file's Icons page for each name (or for an \`.svg\` file of your own). An icon that is already
there is skipped, so it is safe to run again. After running it, add the ids it returns under
\`icons\` in the record of the Figma file. A schema icon with no component in Figma is drawn as a
placeholder, with a warning.

## What the generator does

**In the repository** (\`scripts/figma/generate-table.mjs\`):

1. Reads the schema and the rows, and checks the schema with the table's own validation.
2. Works out every cell as the code would: the value at its path, numbers, sizes, durations,
   dates and "3 hours ago", which tone a status gets, where a progress bar crosses a threshold,
   whether an action is enabled or shown, whether a row can open. These are the functions the
   React table calls (\`@future-standard-ui/table/core\`), not a second copy of them.
3. Writes the script, with that plan and the ids from the record of the Figma file.

**In Figma** (the script, whose shared part is \`scripts/figma/table-runtime.figma.js\`):

- Makes a frame with a header row and one row per data row. Rows are ordinary auto-layout
  frames that a designer owns; header cells and cells are instances of the kit's components, so
  tokens, density, theme and states keep working.
- Gives each cell its content: a text value, or the right \`Cell Content\` component with its
  properties set (status, timestamp, thumbnail, actions and so on).
- Sets column widths through variables. The collection \`Table Columns\` has one width per column
  (\`column/1\` to \`column/12\`) and **one mode per table**, named after the schema's \`id\`. Every
  cell in a column is bound to that column's variable, so a column is resized with one edit.
- Follows the schema's features: a select column (\`selection\`), expand toggles (\`expandable\`,
  ghosted on rows that cannot open), the titles over groups of columns (\`group\`), group rows
  (\`grouping\`), the density, the appearance, and the edge of pinned columns.
- **The appearance** (\`features.appearance\`, \`open\` unless the schema says \`boxed\`) picks the
  Open or Boxed mode of the \`Table Structure\` and \`Table Colors\` variables, as the code picks the
  theme's tokens. Open: no outer frame (its 1px stays, transparent), clear rows and header, the
  header at 14px with 0.4px spacing, cells at weight 400. Boxed: the bordered box.
- **Row lines are drawn by the cells**, as in the code: a row frame draws none. The line is left
  out under the columns the table's rule picks (\`getColumnsWithoutDivider\`: a column's
  \`divider\`, and in the open appearance the picture columns before the first text column),
  under the last row and the row before a group's header, and, in the open appearance, under
  the select and expand cells.
- With \`--container\`, draws the table as it is at that width, down to stacked cards. A stacked
  run leaves the table's column widths alone (cards use none); a run that drops columns at that
  width has its own mode, \`<Id>-<width>\`, so it never shifts the full table's widths.

**With \`--target\`, in a product's file.** The target is a small JSON file: the page, the frame
to put the table in, its position, and the ids of the old table to hide. The script then brings
in the kit's components, variables and styles from the published library, keeps the table's
column widths in that file, takes the colour mode of the frame it is placed in, and **hides**
the old table. It never deletes it.

## Limits

- At most 12 columns.
- A width that is not in pixels (\`%\`, \`fr\`) is drawn at 160px.
- Row tones and states (\`getRowHints\`) are not drawn. A sticky header is not shown as stuck.
- Thumbnails come in three shapes (16:9, 4:3, 1:1), all 64px wide. Any other size is drawn in
  the closest shape, with a warning.
- \`emphasis: 'high'\` makes a plain text cell bold. It does not yet reach a truncated cell, which
  is bold in code.
- One mode per table in \`Table Columns\` depends on how many variable modes the Figma plan
  allows.
- A script Figma runs in one go is at most 50,000 characters. The generator leaves out the
  runtime's comment lines and indentation to stay under it; a table with many columns and rows
  can still go over (lower \`--limit\`).
- Code Connect is not set up.

## Rules for working in the Figma file

- **The agent does not publish the library.** A person does, in Figma. What is waiting to be
  published is listed under \`pending\` in the record of the Figma file.
- **Old tables are hidden, never deleted.**
- **Read the record before changing the file, and update it after.** Check an id with a
  read-only script before relying on it.
- **Look at the screenshot** of every table that is generated before handing it back.

## The files

| File | What it is |
|---|---|
| \`scripts/figma/generate-table.mjs\` | The generator: schema and rows in, a script for Figma out |
| \`scripts/figma/table-runtime.figma.js\` | The part of every generated script that runs in Figma. It is copied into the script as text |
| \`scripts/figma/generate-icons.mjs\` | Icons from Lucide, or your own SVG files, into the Figma file |
| \`docs/figma/table-build-state.json\` | The record of the Figma file: its address, the id of every component, variable, style and icon, what is pending, and notes |
| \`docs/figma/examples/\` | Schemas and rows that have been generated, to copy from |
| \`docs/figma/examples/icons.json\` | Icon names used in schemas → Lucide names |

**Examples**

| Files | Shows |
|---|---|
| \`cameras.schema.json\`, \`cameras.rows.json\` | Ten columns, groups of columns, most cell types |
| \`cameras-grouped.schema.json\` (with \`cameras.rows.json\`) | Group rows; with \`--container 400\`, stacked cards |
| \`clips.schema.json\`, \`clips.rows.json\` | Clips: thumbnails, durations, actions |
| \`review-fixes.schema.json\`, \`review-fixes.rows.json\` | Comfortable density, a row that cannot open |
| \`cctv-experiment/\`, \`table-experiment/\` | Tables placed into two product files with \`--target\`. Each folder has a note on what was done there |

## Asking an agent

**From a mockup:**

> Here is a rough row mockup in Figma: [link to the frame]. Read which cell components it uses
> and in what order, ask me what the data is and which product it belongs to, then write the
> table schema (validate it) and build the full table in Figma from the kit's components with
> realistic sample data. Follow docs/playbooks/figma-table-workflow.md and
> docs/components/table/schema-quickstart.md.

**From a description:**

> Build a table for [purpose] showing [fields]. Write the table schema first, then build the
> table in Figma from the kit's components with sample data, then tell me what you assumed.

**What the agent then does:** read the mockup or the description → write \`<id>.schema.json\` →
choose or write \`<id>.rows.json\` with realistic values (the files in \`docs/figma/examples/\` are
the source for now) → \`pnpm figma:table … --out out.js\` → run \`out.js\` in Figma → check the
screenshot → hand back the frame and the schema.

## Keeping it in step with the code

- The schema is the contract between design, code and agents. If the generator needs something
  the schema cannot say, change the schema, not the generator.
- The generator uses the table's own rules, so a change to how the code formats or decides is
  picked up by building the packages again.
- A change to **the schema's shape** has to be made in three places together: the table, the
  example schemas here, and the generator. To check, generate every example before and after
  and compare the scripts. (2026-12-14: \`selection\` became on/off; the eight example schemas and
  the generator were changed with it, and the scripts differed only in that value.)
- Components hold the design tokens and states; the generator holds the layout. Do not fight
  Figma's instance model.

## Sample data

Our products are consistent: cameras, clips and snapshots, recording nodes, roads and kilometre
posts, offices and routes, users. A shared, realistic sample set would let every story, Figma
frame and test speak the same language. It is on the futures list (decided 2026-09-04) and not
needed yet. Until then the generator uses the rows in \`docs/figma/examples/\`, and the stories
their own (\`packages/table/src/stories.shared.tsx\`). When it is taken up, decide:

- The entities and their fields: cameras, clips, snapshots, recording nodes, users.
- Japanese and English variants of names, offices and routes.
- The edge cases every table must show: long text, empty values, thresholds, mixed statuses.
- One home for it, used by tests, the generator and Storybook.

## How it was built

- **2026-09-04.** The starting frame (\`Table / Starting Frame\`), the \`Table Columns\` variables,
  all 16 \`Cell Content\` components, and the generator. Then the titles over groups of columns,
  group rows, and stacked cards with \`--container\`.
- **2026-09-09.** Icons: Lucide, through \`pnpm figma:icons\`. Tables placed into a copy of a
  product file (\`cctv-experiment/\`).
- **2026-12-09.** Tables placed into a second product file (\`table-experiment/\`).
- **2026-12-10.** Review fixes, mirroring the code: the select and expand columns are 40px at
  every density; every row has an expand toggle, ghosted where it cannot open; thumbnails follow
  \`aspectRatio\`, \`width\` and \`height\`; a file whose library is not yet published with a new
  variant gets the closest one and a warning; every bound colour carries its real colour as a
  base, so a dropped binding does not paint black.
- **2026-12-14.** \`selection\` is on/off, with the table.
`})))()}function u(e){return(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(a,{title:`Guides/Tables in Figma`}),`
`,(0,f.jsx)(s,{path:`docs/playbooks/figma-table-workflow.md`,children:c})]})}function d(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,f.jsx)(t,{...e,children:(0,f.jsx)(u,{...e})}):u(e)}var f;function p(){return(p=e((()=>{f=r(),n(),t(),l(),o()})))()}p();export{d as default};