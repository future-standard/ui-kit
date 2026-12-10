#!/usr/bin/env node
/**
 * Schema → Figma table generator (prototype).
 *
 *   pnpm figma:table docs/figma/examples/cameras.schema.json docs/figma/examples/cameras.rows.json \
 *     --out /tmp/cameras.use_figma.js [--limit 8] [--name "Table / cameras"] [--mode Cameras] [--container 400]
 *
 * Validates the TableSchema with `@future-standard-ui/table-core` (build first), formats the rows the
 * way `@future-standard-ui/table-cells` would, and emits a `use_figma` script that assembles the
 * table on the Figma "Table" page from the kit components (starting-frame pattern, column widths
 * bound to the `Table Columns` variables, header groups, group rows, and the stacked card layout
 * when `--container` is below `features.stacked.below`). `features.expandable` may be `true` or
 * `{ when }` (rows failing it get the disabled toggle, via the core's `canRowExpand`); thumbnail
 * `aspectRatio` / `width` / `height` pick the `Ratio` variant. IDs come from
 * docs/figma/table-build-state.json. Process: docs/playbooks/figma-table-workflow.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const here = path.dirname(fileURLToPath(import.meta.url));

// ---- CLI --------------------------------------------------------------------------------------

const args = process.argv.slice(2);
const positional = [];
const flags = {};
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a.startsWith('--')) {
    flags[a.slice(2)] = args[i + 1];
    i += 1;
  } else positional.push(a);
}
if (positional.length < 2) {
  console.error(
    'Usage: node scripts/figma/generate-table.mjs <schema.json> <rows.json> [--out file] [--limit n] [--name "Table / id"] [--mode Name] [--container px] [--icons icons.json] [--target target.json] [--locale en-GB] [--time-zone Asia/Tokyo] [--now ISO]'
  );
  process.exit(2);
}
const [schemaPath, rowsPath] = positional;
const options = {
  out: flags.out,
  limit: flags.limit ? Number(flags.limit) : 8,
  name: flags.name,
  mode: flags.mode,
  /** Container width in px: applies visibleFrom / visibleUntil and the stacked (card) layout. */
  container: flags.container ? Number(flags.container) : undefined,
  /**
   * Consumer-file placement: JSON `{ pageId, parentId, x, y, hide?: [nodeIds], name? }`. With a target the
   * emitted script imports the kit components/variables/styles by publish key (the library must be
   * enabled in that file), keeps a local `Table Columns` collection there, inherits the parent's colour
   * mode, appends the table to `parentId` at (x, y) and hides the `hide` nodes (the old table).
   */
  target: flags.target ? JSON.parse(fs.readFileSync(path.resolve(flags.target), 'utf8')) : null,
  /** Schema icon name → Lucide icon name (Figma `Icon/<name>` components). */
  icons: flags.icons ?? path.join(repoRoot, 'docs/figma/examples/icons.json'),
  locale: flags.locale ?? 'en-GB',
  timeZone: flags['time-zone'] ?? 'Asia/Tokyo',
  now: flags.now ? Date.parse(flags.now) : Date.parse('2026-09-04T09:00:00+09:00'),
};

// ---- Inputs -----------------------------------------------------------------------------------

const readJson = (p) => JSON.parse(fs.readFileSync(path.resolve(p), 'utf8'));
const schema = readJson(schemaPath);
const rowsAll = readJson(rowsPath);
const rows = rowsAll.slice(0, options.limit);
const ledger = readJson(path.join(repoRoot, 'docs/figma/table-build-state.json'));
const iconMap = fs.existsSync(options.icons) ? readJson(options.icons) : {};
/** Lucide name for a schema icon name, or undefined (the runtime then keeps the placeholder). */
const lucideName = (name) => {
  if (typeof name !== 'string') return undefined;
  const mapped = iconMap[name] ?? name;
  if (!ledger.entities.icons?.[mapped] && !ledger.keys?.icons?.[mapped]) {
    warnings.push(
      `icon "${name}" (${mapped}) has no Icon/* component in Figma yet — run pnpm figma:icons`
    );
    return undefined;
  }
  return mapped;
};

/** Import the built core without its CSS side-effect import (Node cannot load CSS). */
async function loadTableCore() {
  const file = path.join(repoRoot, 'packages/table-core/dist/index.js');
  if (!fs.existsSync(file)) {
    throw new Error('packages/table-core/dist is missing — run `pnpm build` first.');
  }
  const src = fs.readFileSync(file, 'utf8').replace(/^import\s+'\.\/index\.css';/, '');
  return import(`data:text/javascript;base64,${Buffer.from(src).toString('base64')}`);
}
const core = await loadTableCore();
try {
  core.assertSchema(schema);
} catch (error) {
  console.error(`Schema invalid: ${error.message}`);
  process.exit(1);
}
// Conditions and the expand rule come from the core, so Figma decides exactly as the code does.
const { resolvePath, evaluateCondition, canRowExpand } = core;

// ---- Formatting (mirrors packages/table-cells/src/format.ts) ----------------------------------

const isEmpty = (v) => v === null || v === undefined || v === '';
const cap = (s) => (typeof s === 'string' && s ? s[0].toUpperCase() + s.slice(1) : s);

function formatNumber(value, { locale, digits, intl } = {}) {
  if (isEmpty(value)) return undefined;
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(n)) return String(value);
  const opts = { ...intl };
  if (digits !== undefined) {
    opts.minimumFractionDigits = digits;
    opts.maximumFractionDigits = digits;
  }
  return new Intl.NumberFormat(locale, opts).format(n);
}
const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
function formatBytes(value, { locale, digits = 1 } = {}) {
  if (isEmpty(value)) return undefined;
  let n = Number(value);
  if (Number.isNaN(n)) return String(value);
  let unit = 0;
  while (n >= 1000 && unit < BYTE_UNITS.length - 1) {
    n /= 1000;
    unit += 1;
  }
  const text = new Intl.NumberFormat(locale, {
    minimumFractionDigits: unit === 0 ? 0 : digits,
    maximumFractionDigits: unit === 0 ? 0 : digits,
  }).format(n);
  return `${text} ${BYTE_UNITS[unit]}`;
}
function formatDuration(value) {
  if (isEmpty(value)) return undefined;
  const total = Math.max(0, Math.round(Number(value)));
  if (Number.isNaN(total)) return String(value);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (x) => String(x).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
const toDate = (v) => {
  if (isEmpty(v)) return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
};
const formatTime = (d, { locale, timeZone, time }) =>
  new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone, ...time }).format(
    d
  );
const formatDate = (d, { locale, timeZone, date }) =>
  new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone,
    ...date,
  }).format(d);
function formatRelative(d, { locale, now }) {
  const diff = (d.getTime() - now) / 1000;
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const steps = [
    [60, 1, 'second'],
    [3600, 60, 'minute'],
    [86400, 3600, 'hour'],
    [86400 * 30, 86400, 'day'],
    [86400 * 365, 86400 * 30, 'month'],
    [Number.POSITIVE_INFINITY, 86400 * 365, 'year'],
  ];
  const [, div, unit] = steps.find(([limit]) => abs < limit);
  return rtf.format(Math.round(diff / div), unit);
}

// ---- Thumbnails (mirrors packages/table-cells/src/cells/thumbnail.ts) ------------------------

/** `'16/9'`, `'4:3'`, `'1'` or `1.5` → a ratio; `undefined` when not usable (default applies). */
function parseAspectRatio(value) {
  const positive = (n) => (Number.isFinite(n) && n > 0 ? n : undefined);
  if (typeof value === 'number') return positive(value);
  if (typeof value !== 'string') return undefined;
  const pair = /^\s*(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)\s*$/.exec(value);
  if (pair) {
    const width = positive(Number(pair[1]));
    const height = positive(Number(pair[2]));
    return width && height ? width / height : undefined;
  }
  return positive(Number(value));
}
/**
 * `Cell Content/Thumbnail` has one variant per ratio at width 64: a cell's content slot cannot be
 * resized on an instance, so other sizes fall back to the closest ratio with a warning.
 */
const THUMBNAIL_RATIOS = [
  ['16:9', 16 / 9],
  ['4:3', 4 / 3],
  ['1:1', 1],
];
function thumbnailRatio(column, opts) {
  const num = (v) => (typeof v === 'number' ? v : undefined);
  const width = num(opts.width) ?? 64;
  const ratio = parseAspectRatio(opts.aspectRatio) ?? 16 / 9;
  const height = num(opts.height) ?? Math.round(width / ratio);
  const exact = THUMBNAIL_RATIOS.find(([, r]) => width === 64 && Math.round(64 / r) === height);
  if (exact) return exact[0];
  const distance = ([, r]) => Math.abs(Math.log(r / (width / height)));
  const [closest] = THUMBNAIL_RATIOS.reduce((best, v) => (distance(v) < distance(best) ? v : best));
  warnings.push(
    `${column.id}: thumbnail ${width}×${height} has no Figma variant; drawn as Ratio=${closest} at 64px wide`
  );
  return closest;
}

// ---- Plan -------------------------------------------------------------------------------------

const warnings = [];
const PLACEHOLDER = '—';
const text = (value) => ({ kind: 'text', value: isEmpty(value) ? PLACEHOLDER : String(value) });
const content = (set, variant, props, extra = {}) => ({
  kind: 'content',
  set,
  variant,
  props,
  ...extra,
});
const tone = (t) => cap(t ?? 'neutral');

/** One cell of the plan: plain text or a Cell Content/* component with its properties. */
function cellSpec(column, row) {
  const type = column.cell?.type ?? 'text';
  const opts = column.cell?.options ?? {};
  const value = resolvePath(row, column.accessor ?? column.id);
  const fmt = {
    locale: opts.locale ?? options.locale,
    timeZone: opts.timeZone ?? options.timeZone,
  };
  switch (type) {
    case 'text':
      return text(value);
    case 'number': {
      const t = formatNumber(value, { locale: fmt.locale, digits: opts.digits, intl: opts.intl });
      if (t === undefined) return text(value);
      return content('Cell Content/Number', null, {
        Value: t,
        Unit: opts.unit ?? '',
        'Show unit': Boolean(opts.unit),
      });
    }
    case 'bytes': {
      const t = formatBytes(value, { locale: fmt.locale, digits: opts.digits });
      return t === undefined ? text(value) : content('Cell Content/Bytes', null, { Value: t });
    }
    case 'duration': {
      const t = formatDuration(value);
      return t === undefined ? text(value) : content('Cell Content/Duration', null, { Value: t });
    }
    case 'boolean':
      return value
        ? content('Cell Content/Boolean', 'Value=True', { 'Yes label': opts.yes ?? 'Yes' })
        : content('Cell Content/Boolean', 'Value=False', { 'No label': opts.no ?? PLACEHOLDER });
    case 'timestamp': {
      const d = toDate(value);
      if (!d) return text(value);
      const primary =
        opts.primary === 'date'
          ? formatDate(d, { ...fmt, date: opts.date })
          : formatTime(d, { ...fmt, time: opts.time });
      const secondaryKind =
        opts.secondary === 'none'
          ? 'None'
          : opts.secondary === 'relative' || opts.relative === true
            ? 'Relative'
            : 'Date';
      const secondary =
        secondaryKind === 'None'
          ? ''
          : secondaryKind === 'Relative'
            ? formatRelative(d, { locale: fmt.locale, now: options.now })
            : opts.primary === 'date'
              ? formatTime(d, { ...fmt, time: opts.time })
              : formatDate(d, { ...fmt, date: opts.date });
      return content(
        'Cell Content/Timestamp',
        `Bold=${opts.bold ? 'True' : 'False'}, Secondary=${secondaryKind}`,
        { Time: primary, 'Secondary text': secondary }
      );
    }
    case 'multiline': {
      const lines = Array.isArray(opts.lines) ? opts.lines : [];
      const read = (line) => {
        if (!line) return '';
        const v = resolvePath(row, line.accessor);
        return `${line.prefix ?? ''}${isEmpty(v) ? PLACEHOLDER : String(v)}`;
      };
      return content(
        'Cell Content/Multiline',
        `Emphasis=${lines[0]?.emphasis === 'high' ? 'High' : 'Normal'}`,
        {
          'Line 1': read(lines[0]),
          'Line 2': read(lines[1]),
          'Line 3': read(lines[2]),
          'Show line 3': lines.length > 2,
        }
      );
    }
    case 'composite': {
      const parts = Array.isArray(opts.parts) ? opts.parts : [];
      const val = (p) => {
        if (!p) return '';
        const v = resolvePath(row, p.accessor);
        return isEmpty(v) ? PLACEHOLDER : String(v);
      };
      return content('Cell Content/Composite', null, {
        'Label 1': parts[0]?.label ?? '',
        'Value 1': val(parts[0]),
        'Unit 1': parts[0]?.unit ?? '',
        'Label 2': parts[1]?.label ?? '',
        'Value 2': val(parts[1]),
        'Unit 2': parts[1]?.unit ?? '',
        Separator: opts.separator ?? '·',
        'Show labels': parts.some((p) => p.label !== undefined),
        'Show units': parts.some((p) => p.unit !== undefined),
        'Show part 2': parts.length > 1,
        'Show separator': opts.separator !== undefined,
      });
    }
    case 'status': {
      if (isEmpty(value)) return text(value);
      const key = String(value);
      const variant = opts.variant === 'badge' ? 'Badge' : 'Dot';
      return content('Cell Content/Status', `Variant=${variant}, Tone=${tone(opts.tones?.[key])}`, {
        Label: opts.labels?.[key] ?? key,
      });
    }
    case 'thumbnail': {
      const state = isEmpty(value) ? 'Empty' : 'Image';
      return content(
        'Cell Content/Thumbnail',
        `State=${state}, Ratio=${thumbnailRatio(column, opts)}`,
        {}
      );
    }
    case 'link':
      return isEmpty(value)
        ? text(value)
        : content('Cell Content/Link', 'State=Default', { Label: String(value) });
    case 'actions': {
      const specs = Array.isArray(opts.actions) ? opts.actions : [];
      const visible = specs.filter((s) => evaluateCondition(s.visibleWhen, row));
      if (visible.length > 3) {
        warnings.push(`${column.id}: ${visible.length} actions, Figma component shows 3`);
      }
      return content(
        'Cell Content/Actions',
        null,
        {
          'Show action 1': visible.length > 0,
          'Show action 2': visible.length > 1,
          'Show action 3': visible.length > 2,
        },
        { icons: visible.slice(0, 3).map((s) => lucideName(s.icon) ?? null) }
      );
    }
    case 'switch': {
      const enabled = evaluateCondition(opts.enabledWhen, row);
      return content(
        'Cell Content/Switch',
        `Checked=${value ? 'True' : 'False'}, Disabled=${enabled ? 'False' : 'True'}`,
        {}
      );
    }
    case 'progress': {
      if (isEmpty(value)) return text(value);
      const n = Number(value);
      const max = opts.maxAccessor ? Number(resolvePath(row, opts.maxAccessor)) : (opts.max ?? 100);
      const ratio = max > 0 ? Math.min(1, Math.max(0, n / max)) : 0;
      const percent = Math.round(ratio * 100);
      const thresholds = Array.isArray(opts.thresholds) ? opts.thresholds : [];
      const hit = [...thresholds]
        .sort((a, b) => b.from - a.from)
        .find((t) => percent >= t.from)?.tone;
      const valueText =
        opts.valueFormat === 'raw'
          ? `${formatNumber(n, { locale: fmt.locale, digits: opts.digits })}${opts.unit ?? '%'}`
          : `${percent}%`;
      return content(
        'Cell Content/Progress',
        `Tone=${hit ? cap(hit) : 'Default'}`,
        { Value: valueText, 'Show value': opts.showValue ?? true },
        { fill: ratio, fillWidth: true }
      );
    }
    case 'truncate':
      return isEmpty(value)
        ? text(value)
        : content('Cell Content/Truncate', null, { Value: String(value) }, { fillWidth: true });
    case 'icon': {
      if (isEmpty(value)) return text(value);
      const name = String(value);
      const remap = opts.icons?.[name] ?? name;
      return content('Cell Content/Icon', null, {}, { icon: lucideName(remap) ?? null });
    }
    default:
      warnings.push(`${column.id}: unknown cell type "${type}", rendered as text`);
      return text(value);
  }
}

function widthPx(column) {
  const m = typeof column.width === 'string' ? /^(\d+(?:\.\d+)?)px$/.exec(column.width) : null;
  if (m) return Number(m[1]);
  if (column.width !== undefined) {
    warnings.push(`${column.id}: width "${column.width}" is not px; using 160`);
  }
  return 160;
}

// Container: column visibility and the stacked (card) layout follow the table's container breakpoints.
const BREAKPOINT_PX = { sm: 480, md: 720, lg: 960, xl: 1200 };
const container = options.container;
const isVisible = (c) => {
  if (container === undefined) return true;
  if (c.visibleFrom && container < BREAKPOINT_PX[c.visibleFrom]) return false;
  if (c.visibleUntil && container >= BREAKPOINT_PX[c.visibleUntil]) return false;
  return true;
};
const visibleColumns = schema.columns.filter(isVisible);
const stackedBelow = schema.features?.stacked?.below;
const stacked =
  container !== undefined && stackedBelow !== undefined && container < BREAKPOINT_PX[stackedBelow];

const columns = visibleColumns.map((c) => ({
  id: c.id,
  label: c.header ?? '',
  align: cap(c.align ?? 'start'),
  emphasis: cap(c.emphasis ?? 'normal'),
  sortable: Boolean(c.sortable),
  widthPx: widthPx(c),
  pin: c.pin,
  edge: undefined,
}));
// Pinned-edge shadow on the innermost pinned column (pins are switched off while stacked).
const lastStart = stacked ? -1 : columns.map((c) => c.pin).lastIndexOf('start');
if (lastStart >= 0) columns[lastStart].edge = 'Start';
const firstEnd = stacked ? -1 : columns.findIndex((c) => c.pin === 'end');
if (firstEnd >= 0) columns[firstEnd].edge = 'End';

// Header groups: runs of adjacent equal titles merge into one cell; untitled runs get an Empty cell.
const headerGroups = [];
if (!stacked && visibleColumns.some((c) => c.group)) {
  for (let i = 0; i < visibleColumns.length; i += 1) {
    const title = visibleColumns[i].group;
    const last = headerGroups[headerGroups.length - 1];
    if (last && last.title === title) last.span += 1;
    else headerGroups.push({ title, span: 1, from: i });
  }
}

// Grouping: rows sorted by the grouping accessor, one section per value (the code groups adjacent rows).
const grouping = schema.features?.grouping;
const sections = [];
if (grouping) {
  const keyOf = (row) => String(resolvePath(row, grouping.by));
  const sorted = rows
    .map((row, i) => ({ row, i, key: keyOf(row) }))
    .sort((a, b) => a.key.localeCompare(b.key) || a.i - b.i);
  for (const { row, key } of sorted) {
    const last = sections[sections.length - 1];
    if (last && last.key === key) last.rows.push(row);
    else sections.push({ key, label: key, rows: [row] });
  }
} else {
  sections.push({ rows });
}

const plan = {
  name:
    options.name ??
    options.target?.name ??
    `Table / ${schema.id ?? 'table'}${stacked ? ` (stacked ${container})` : ''}`,
  target: options.target,
  modeName: options.mode ?? cap(schema.id ?? 'table'),
  density: cap(schema.features?.density ?? 'normal'),
  selection: schema.features?.selection ?? 'none',
  // `true` or `{ when }`: every row gets a toggle; rows failing `when` get the disabled one.
  expandable: Boolean(schema.features?.expandable),
  columns,
  headerGroups,
  sections: sections.map((sec) => ({
    label: sec.label,
    count: sec.rows.length,
    rows: sec.rows.map((row) => ({
      cells: columns.map((_, i) => cellSpec(visibleColumns[i], row)),
      canExpand: canRowExpand(schema, row),
    })),
  })),
  stacked: stacked
    ? {
        container,
        below: stackedBelow,
        titleIndex: columns.findIndex((c) => c.emphasis === 'High'),
      }
    : null,
  warnings: [...new Set(warnings)],
};

const ids = {
  pages: ledger.entities.pages,
  variables: ledger.entities.variables,
  components: ledger.entities.components,
  styles: ledger.entities.styles,
  collections: ledger.entities.collections,
  modes: ledger.entities.modes,
  icons: ledger.entities.icons ?? {},
  keys: ledger.keys ?? null,
  colorsCollectionId: ledger.library.colorsCollectionId,
  colorsLightModeId: ledger.library.colorsLightModeId,
};

// ---- Emit -------------------------------------------------------------------------------------

const runtime = fs.readFileSync(path.join(here, 'table-runtime.figma.js'), 'utf8');
const script = [
  `// Generated by scripts/figma/generate-table.mjs from ${path.basename(schemaPath)} (${rows.length} rows). Run with use_figma.`,
  `const PLAN = ${JSON.stringify(plan)};`,
  `const IDS = ${JSON.stringify(ids)};`,
  runtime,
  'return await run(PLAN, IDS, figma);',
  '',
].join('\n');

const summary = [
  `${columns.length} columns × ${rows.length} rows`,
  stacked ? `stacked at ${container}px` : null,
  options.target ? `target ${options.target.parentId}` : null,
  grouping ? `grouped by ${grouping.by}` : null,
  headerGroups.length ? 'header groups' : null,
]
  .filter(Boolean)
  .join(', ');
if (options.out) {
  fs.writeFileSync(path.resolve(options.out), script);
  console.error(`Wrote ${script.length} chars to ${options.out} (${summary}).`);
} else {
  process.stdout.write(script);
}
for (const w of plan.warnings) console.error(`warning: ${w}`);
