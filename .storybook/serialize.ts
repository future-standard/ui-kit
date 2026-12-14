/**
 * Turn what a story drew into stable text, a line per element, so it can be compared with a
 * recorded file by a plain text diff. Used by `recording.ts`.
 *
 * Normalised, because they differ between renderers without being a difference in output:
 *  - generated CSS-module class names (`_row_14cnb_197` from a build, `_row_ba1d36` under the
 *    test runner → `row`)
 *  - attribute order and the order of inline style declarations
 *  - adjacent text nodes (React emits one per expression)
 *  - `checked` / `value` attributes: reported from the live property instead (`:checked`)
 */

const GENERATED_CLASS = /^_([A-Za-z][A-Za-z0-9]*)_(?:[\w-]{5}_\d+|[0-9a-f]{6})$/;

const normaliseClass = (value: string): string =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map((name) => name.replace(GENERATED_CLASS, '$1'))
    .join(' ');

const normaliseStyle = (value: string): string =>
  value
    .split(';')
    .map((declaration) => declaration.trim())
    .filter(Boolean)
    .sort()
    .join('; ');

const PROPERTY_ONLY = new Set(['checked', 'value']);

const describeElement = (element: Element): string => {
  const attributes: Array<[string, string]> = [];
  for (const attribute of Array.from(element.attributes)) {
    if (PROPERTY_ONLY.has(attribute.name)) continue;
    let value = attribute.value;
    if (attribute.name === 'class') value = normaliseClass(value);
    if (attribute.name === 'style') value = normaliseStyle(value);
    attributes.push([attribute.name, value]);
  }
  if (element instanceof HTMLInputElement) {
    if (element.type === 'checkbox' || element.type === 'radio') {
      attributes.push([':checked', String(element.checked)]);
      if (element.indeterminate) attributes.push([':indeterminate', 'true']);
    }
  }
  attributes.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const text = attributes.map(([name, value]) => ` ${name}=${JSON.stringify(value)}`).join('');
  return `<${element.tagName.toLowerCase()}${text}>`;
};

const walk = (node: Node, depth: number, lines: string[]): void => {
  const indent = '  '.repeat(depth);
  let pendingText = '';
  const flushText = () => {
    if (pendingText.trim() !== '') lines.push(`${indent}${JSON.stringify(pendingText)}`);
    pendingText = '';
  };
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === 3) {
      pendingText += child.nodeValue ?? '';
    } else if (child.nodeType === 1) {
      flushText();
      lines.push(`${indent}${describeElement(child as Element)}`);
      walk(child, depth + 1, lines);
    }
  }
  flushText();
};

/** One line per element or text run, indented by depth. */
export const serialize = (root: Node): string[] => {
  const lines: string[] = [];
  walk(root, 0, lines);
  return lines;
};

/**
 * Minimal line diff (longest common subsequence). Returns only the changed lines, prefixed with
 * `-` / `+`, each change block headed by the 1-based line it starts at in `before`.
 */
export const diffLines = (before: readonly string[], after: readonly string[]): string[] => {
  const rows = before.length;
  const cols = after.length;
  const lcs: number[][] = Array.from({ length: rows + 1 }, () =>
    new Array<number>(cols + 1).fill(0)
  );
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      lcs[i][j] =
        before[i] === after[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const out: string[] = [];
  let i = 0;
  let j = 0;
  let inBlock = false;
  const open = () => {
    if (!inBlock) out.push(`@@ line ${i + 1}`);
    inBlock = true;
  };
  while (i < rows || j < cols) {
    if (i < rows && j < cols && before[i] === after[j]) {
      inBlock = false;
      i += 1;
      j += 1;
    } else if (i < rows && (j === cols || lcs[i + 1][j] >= lcs[i][j + 1])) {
      open();
      out.push(`- ${before[i].trimStart()}`);
      i += 1;
    } else {
      open();
      out.push(`+ ${after[j].trimStart()}`);
      j += 1;
    }
  }
  return out;
};
