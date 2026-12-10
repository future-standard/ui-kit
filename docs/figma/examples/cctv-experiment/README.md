# CCTV experiment fixtures (2026-09-09)

Schemas, rows and placement targets used to replace the old tables in the copied CCTV product file
("Experiment", `YU2fzDGYRK6uaYmZIeXPa9`, page "📹2b. Camera") with the new kit tables. One triple per
view: `<view>.schema.json` (TableSchema), `<view>.rows.json` (values read off the old design),
`<view>.target.json` (where the table goes and which old node to hide).

    pnpm figma:table docs/figma/examples/cctv-experiment/clips.schema.json \
      docs/figma/examples/cctv-experiment/clips.rows.json --limit 10 --locale en-GB \
      --now 2024-06-09T12:34:00+09:00 --target docs/figma/examples/cctv-experiment/clips.target.json --out out.js

Then run `out.js` with `use_figma` against the Experiment file. Column widths were chosen to keep the
old table widths (640 / 1008 px); timestamp columns carry `locale: "en-ZA"` for the product's `2024/06/09` date order with the kit's utility column (40) and cell padding (12).

## Status (2026-09-09)

| View | New table node | Status |
|---|---|---|
| Single Camera - Videos - List | `13012:23440` | Done: generated at (176, 506), old table hidden, Create clip uses `Icon/scissors`. |
| Single Camera - Clips | `13018:23283` | Done after the Timestamp fix + republish: generated at (176, 506), old table hidden. |
| Single Camera - Snapshots | `13019:22442` | Done: generated at (176, 506), old table hidden. |

Overview, Presets & Patrols and the Videos grid views have no tables. Known gap: `emphasis: "high"` bolds only the Cell's own Value text, so the truncated Clip/Snapshot names are not bold in Figma while they are in code.
