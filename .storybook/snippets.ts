/**
 * The code shown beside each example, written two ways from the story's own settings: as a React
 * screen would write it, and as a page with no framework would. Because both come from the
 * settings the story is drawn from, a snippet cannot drift from what is shown.
 */
import { isViewElement, isViewForeign } from '@future-standard-ui/view';
import { type PlainSpec, propsOf } from './renderers';

/** How to write what cannot be printed from its value (`parameters.snippet`). */
export type SnippetOverrides = {
  /**
   * Values that have a name in the reader's code: a dataset, a set of cells, a function. Each is
   * written by that name wherever it appears, e.g. `{ devices, cells }` gives `data={devices}`.
   */
  named?: Record<string, unknown>;
  /** Source text by prop name, e.g. `{ icon: '<StarIcon />' }`. */
  react?: Record<string, string>;
  /** Source text by option name, or `children` for the content, e.g. `{ children: 'starIcon' }`. */
  plain?: Record<string, string>;
  /** The whole snippet, hand-written, for a story that is more than one component. */
  code?: { react: string; plain: string };
};

const WIDTH = 100;
/** A value longer than this is written once above the component, under its prop's name. */
const INLINE = 60;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

type Props = Record<string, unknown>;
type Names = Map<unknown, string>;
/** A prop's value as source text; may move a long value into a constant and return its name. */
type Writer = (name: string, value: unknown) => string | undefined;

const quote = (text: string) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

const indent = (text: string) =>
  text
    .split('\n')
    .map((line) => `  ${line}`)
    .join('\n');

/** `{ a, b }` on one line when it fits in `room` columns, otherwise one item per line. */
const lay = (open: string, items: string[], close: string, room: number): string => {
  if (items.length === 0) return `${open}${close}`;
  const pad = open === '{' ? ' ' : '';
  const inline = `${open}${pad}${items.join(', ')}${pad}${close}`;
  if (!inline.includes('\n') && inline.length <= room) return inline;
  return `${open}\n${items.map((item) => `${indent(item)},`).join('\n')}\n${close}`;
};

/** An object's members as `key: value` texts. A member with no written form is left out. */
const members = (value: object, text: Writer, overrides: Record<string, string> = {}): string[] =>
  Object.entries(value).flatMap(([key, member]) => {
    // Not set, or a named thing (an icon) switched off.
    if (member === undefined || (key in overrides && member === false)) return [];
    const written = key in overrides ? overrides[key] : text(key, member);
    if (written === undefined) return [];
    return [written === key ? key : `${IDENTIFIER.test(key) ? key : quote(key)}: ${written}`];
  });

/**
 * A value as source text, or `undefined` when it has no written form (a function, an element).
 * `depth` is how far the value is indented and `lead` how much of its first line is already used
 * (by `key: ` or `const name = `), so that what fits on a line stays on one.
 */
const write = (value: unknown, names: Names, depth = 0, lead = 0): string | undefined => {
  const named = names.get(value);
  if (named !== undefined) return named;
  if (typeof value === 'string') return quote(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value === null) return 'null';
  if (typeof value !== 'object') return undefined;
  // One column is kept for the comma or semicolon that follows.
  const room = WIDTH - depth * 2 - lead - 1;
  if (Array.isArray(value)) {
    const items = value.flatMap((member) => write(member, names, depth + 1) ?? []);
    return lay('[', items, ']', room);
  }
  if ('$$typeof' in value || isViewElement(value) || isViewForeign(value)) return undefined;
  const inside: Writer = (key, member) => write(member, names, depth + 1, key.length + 2);
  return lay('{', members(value, inside), '}', room);
};

/** `<Button design='danger'>Delete</Button>` */
const reactCall = (
  component: string,
  props: Props,
  text: Writer,
  overrides: Record<string, string> = {}
): string => {
  const written: string[] = [];
  let children: string | undefined;
  for (const [name, value] of Object.entries(props)) {
    // Not set, or a named thing (an icon) switched off.
    if (value === undefined || (name in overrides && value === false)) continue;
    if (name === 'children') {
      children = overrides.children ?? (typeof value === 'string' ? value : undefined);
    } else if (name in overrides) {
      written.push(`${name}={${overrides[name]}}`);
    } else if (typeof value === 'string' && !value.includes("'")) {
      written.push(`${name}='${value}'`);
    } else if (value === true) {
      written.push(name);
    } else {
      const source = text(name, value);
      if (source !== undefined) written.push(`${name}={${source}}`);
    }
  }
  const close = children === undefined ? ' />' : `>${children}</${component}>`;
  const line = `<${component}${written.map((prop) => ` ${prop}`).join('')}${close}`;
  if (line.length <= WIDTH && !line.includes('\n')) return line;
  const end = children === undefined ? '/>' : `>\n  ${children}\n</${component}>`;
  return `<${component}\n${written.map(indent).join('\n')}\n${end}`;
};

/** `describeButton({ design: 'danger' }, 'Delete')` */
const describeCall = (
  spec: PlainSpec<unknown>,
  props: Props,
  text: Writer,
  overrides: Record<string, string> = {}
): string => {
  if (!spec.describe) return '';
  const [options, children] = spec.from(props);
  const content = overrides.children ?? text('children', children);
  return `${spec.name}(${lay('{', members(options, text, overrides), '}', WIDTH)}${
    content === undefined ? '' : `, ${content}`
  })`;
};

/** `mountTable(element, { schema, data })` */
const mountCall = (
  spec: PlainSpec<unknown>,
  props: Props,
  text: Writer,
  overrides: Record<string, string> = {}
): string => {
  const start = `${spec.name}(element, `;
  return `${start}${lay('{', members(props, text, overrides), '}', WIDTH - start.length - 2)});`;
};

/** The code with no framework, for one set of props or several. */
const plainCode = (
  spec: PlainSpec<unknown>,
  list: Props[],
  text: Writer,
  overrides?: Record<string, string>
): string => {
  if (spec.mount) return list.map((props) => mountCall(spec, props, text, overrides)).join('\n');
  const calls = list.map((props) => describeCall(spec, props, text, overrides));
  if (calls.length > 1) {
    return `createRoot(element).render([\n${calls.map((call) => `  ${call},`).join('\n')}\n]);`;
  }
  const line = `createRoot(element).render(${calls[0]});`;
  return line.length <= WIDTH ? line : `createRoot(element).render(\n  ${calls[0]}\n);`;
};

type Described = {
  title: string;
  component?: unknown;
};

/** The component's name as written in code: `DataTable` for the story titled `Components/Table`. */
export const componentName = ({ title, component }: Described): string => {
  const known = component as
    | { __docgenInfo?: { displayName?: string }; displayName?: string; name?: string }
    | undefined;
  return (
    known?.__docgenInfo?.displayName ||
    known?.displayName ||
    known?.name ||
    (title.split('/').pop() ?? title)
  );
};

/**
 * The snippet for a story as it stands now: its current settings (so changing a control changes
 * the code), written for whichever form of the component is being shown. A story that shows
 * several settings together gets one line of code for each.
 */
export const storySnippet = (
  context: Described & {
    args: Props;
    parameters: Record<string, unknown>;
    globals: Record<string, unknown>;
  }
): string => {
  const spec = context.parameters.plain as PlainSpec<unknown> | undefined;
  const overrides = (context.parameters.snippet ?? {}) as SnippetOverrides;
  const plain = spec !== undefined && context.globals.renderer === 'plain';
  if (overrides.code) return overrides.code[plain ? 'plain' : 'react'];

  const { one, each } = propsOf(context.args, context.parameters);
  const list = each ?? [one];

  const names: Names = new Map();
  for (const [name, value] of Object.entries(overrides.named ?? {})) {
    // Only things with an identity: every `true` or `'UTC'` is not "the" named one.
    if ((typeof value === 'object' && value !== null) || typeof value === 'function') {
      names.set(value, name);
    }
  }

  // A long value (a table's schema) is written once, above, as a constant named after its prop,
  // when every example shown uses that same value.
  const constants = new Map<string, string>();
  const text: Writer = (name, value) => {
    const written = write(value, names, 0, `const ${name} = `.length);
    if (written === undefined || names.has(value)) return written;
    const long = written.includes('\n') || written.length > INLINE;
    if (!long || !IDENTIFIER.test(name) || !list.every((props) => props[name] === value)) {
      return written;
    }
    constants.set(name, written);
    return name;
  };

  const code =
    plain && spec
      ? plainCode(spec, list, text, overrides.plain)
      : list
          .map((props) => reactCall(componentName(context), props, text, overrides.react))
          .join('\n');
  const above = [...constants].map(([name, written]) => `const ${name} = ${written};`);
  return [...above, code].join('\n\n');
};
