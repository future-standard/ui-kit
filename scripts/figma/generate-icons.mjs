#!/usr/bin/env node
/**
 * Icon generator: Lucide SVGs (or custom SVG files) → `Icon/<name>` components on the Figma
 * "Icons" page.
 *
 *   pnpm figma:icons camera cctv pencil ./my-icons/custom-thing.svg --out /tmp/icons.use_figma.js
 *   pnpm figma:icons --from docs/figma/examples/icons.json --out /tmp/icons.use_figma.js
 *
 * Icons are the kit's standard set, Lucide (ISC), read from `lucide-static`; a path argument imports a
 * custom SVG under its file name. Components are 16×16 (Lucide's 24 viewBox scaled, stroke 2 → 1.33)
 * with black strokes that instances recolour. Existing components with the same name are skipped, so
 * the script is safe to re-run. Record the returned IDs in docs/figma/table-build-state.json → icons.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const flags = {};
const names = [];
for (let i = 0; i < args.length; i += 1) {
  if (args[i].startsWith('--')) {
    flags[args[i].slice(2)] = args[i + 1];
    i += 1;
  } else names.push(args[i]);
}
if (flags.from) {
  const map = JSON.parse(fs.readFileSync(path.resolve(flags.from), 'utf8'));
  for (const [key, value] of Object.entries(map)) if (!key.startsWith('$')) names.push(value);
}
if (!names.length) {
  console.error(
    'Usage: node scripts/figma/generate-icons.mjs <lucide-name | file.svg> … [--from icons.json] [--out file]'
  );
  process.exit(2);
}

const icons = [];
for (const name of [...new Set(names)]) {
  const isFile = name.endsWith('.svg');
  const file = isFile
    ? path.resolve(name)
    : path.join(repoRoot, 'node_modules/lucide-static/icons', `${name}.svg`);
  if (!fs.existsSync(file)) {
    console.error(`${isFile ? 'File' : 'Lucide icon'} not found: ${file}`);
    process.exit(1);
  }
  const svg = fs
    .readFileSync(file, 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s(width|height)="[^"]*"/g, '')
    .replace('<svg', '<svg width="16" height="16"');
  icons.push({
    name: isFile ? path.basename(name, '.svg') : name,
    source: isFile
      ? path.relative(repoRoot, file)
      : `lucide-static/icons/${name}.svg (Lucide, ISC)`,
    svg,
  });
}

const script = `const ICONS = ${JSON.stringify(icons)};
// Icons page: after "Components" if it has to be created.
let page = figma.root.children.find((p) => p.name === 'Icons');
if (!page) {
  page = figma.createPage();
  page.name = 'Icons';
  const components = figma.root.children.find((p) => p.name === 'Components');
  if (components) figma.root.insertChild(figma.root.children.indexOf(components) + 1, page);
}
await figma.setCurrentPageAsync(page);
const existing = new Map(page.findAllWithCriteria({ types: ['COMPONENT'] }).map((c) => [c.name, c]));
const created = [];
const skipped = [];
const ids = {};
// Grid: 12 per row, 40px pitch, below whatever is already on the page.
let startY = 0;
for (const n of page.children) startY = Math.max(startY, n.y + n.height + 40);
let col = 0;
let row = 0;
for (const icon of ICONS) {
  const name = 'Icon/' + icon.name;
  if (existing.has(name)) {
    skipped.push(name);
    ids[icon.name] = existing.get(name).id;
    continue;
  }
  const svgNode = figma.createNodeFromSvg(icon.svg);
  const comp = figma.createComponent();
  comp.name = name;
  comp.resize(16, 16);
  comp.fills = [];
  for (const child of [...svgNode.children]) {
    comp.appendChild(child);
    child.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
  }
  svgNode.remove();
  comp.description = 'Icon "' + icon.name + '". Source: ' + icon.source + '. 16×16 (24 viewBox scaled), stroke follows Lucide. Recolour in instances (selection colours); in table cells the generator binds strokes to the table text variables. Code: <' + icon.name + ' size={16} /> from lucide-react, injected via createTableCells({ icons }).';
  page.appendChild(comp);
  comp.x = 40 + col * 40;
  comp.y = startY + 40 + row * 40;
  col += 1;
  if (col === 12) { col = 0; row += 1; }
  created.push(comp.id);
  ids[icon.name] = comp.id;
}
return { pageId: page.id, createdNodeIds: created, skipped, icons: ids };
`;
if (flags.out) {
  fs.writeFileSync(path.resolve(flags.out), script);
  console.error(`Wrote ${script.length} chars to ${flags.out} (${icons.length} icons).`);
} else process.stdout.write(script);
