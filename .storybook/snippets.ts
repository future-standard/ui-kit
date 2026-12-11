/**
 * The code shown beside each example, written two ways from the story's own settings: as a React
 * screen would write it, and as a page with no framework would. Because both come from the
 * settings the story is drawn from, a snippet cannot drift from what is shown.
 */
import { isViewElement, isViewForeign } from '@future-standard-ui/view';
import { type PlainSpec, settingsOf } from './renderers';

/** Source text to use in place of a value that cannot be printed (an icon, a handler). */
export type SnippetOverrides = {
  /** By prop name, e.g. `{ icon: '<StarIcon />' }`. */
  react?: Record<string, string>;
  /** By option name, or `children` for the content, e.g. `{ children: 'starIcon' }`. */
  plain?: Record<string, string>;
  /** The whole snippet, hand-written, for a story that is more than one component. */
  code?: { react: string; plain: string };
};

const WIDTH = 100;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** A value as source text, or `undefined` when it has no useful written form (a function, an element). */
const literal = (value: unknown): string | undefined => {
  if (typeof value === 'string') return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined;
  if ('$$typeof' in value || isViewElement(value) || isViewForeign(value)) return undefined;
  return object(value as Record<string, unknown>);
};

const object = (value: Record<string, unknown>, overrides: Record<string, string> = {}) => {
  const entries = Object.entries(value).flatMap(([key, member]) => {
    // Not set, or a named thing (an icon) switched off.
    if (member === undefined || (key in overrides && member === false)) return [];
    const text = key in overrides ? overrides[key] : literal(member);
    return text === undefined ? [] : [`${IDENTIFIER.test(key) ? key : `'${key}'`}: ${text}`];
  });
  return entries.length > 0 ? `{ ${entries.join(', ')} }` : '{}';
};

/** `<Button design='danger'>Delete</Button>` */
export const reactSnippet = (
  component: string,
  args: Record<string, unknown>,
  overrides: Record<string, string> = {}
): string => {
  const props: string[] = [];
  let children: string | undefined;
  for (const [name, value] of Object.entries(args)) {
    // Not set, or a named thing (an icon) switched off.
    if (value === undefined || (name in overrides && value === false)) continue;
    if (name === 'children') {
      children = overrides.children ?? (typeof value === 'string' ? value : undefined);
    } else if (name in overrides) {
      props.push(`${name}={${overrides[name]}}`);
    } else if (typeof value === 'string') {
      props.push(`${name}='${value}'`);
    } else if (value === true) {
      props.push(name);
    } else {
      const text = literal(value);
      if (text !== undefined) props.push(`${name}={${text}}`);
    }
  }
  const close = children === undefined ? ' />' : `>${children}</${component}>`;
  const line = `<${component}${props.map((prop) => ` ${prop}`).join('')}${close}`;
  if (line.length <= WIDTH) return line;
  const end = children === undefined ? '/>' : `>\n  ${children}\n</${component}>`;
  return `<${component}\n${props.map((prop) => `  ${prop}`).join('\n')}\n${end}`;
};

/** `describeButton({ design: 'danger' }, 'Delete')` */
const plainCall = (
  spec: PlainSpec<unknown>,
  args: unknown,
  overrides: Record<string, string> = {}
): string => {
  const [options, children] = spec.from(args);
  const content = overrides.children ?? literal(children);
  return `${spec.name}(${object(options as Record<string, unknown>, overrides)}${
    content === undefined ? '' : `, ${content}`
  })`;
};

/** `createRoot(element).render(describeButton({ design: 'danger' }, 'Delete'));` */
export const plainSnippet = (
  spec: PlainSpec<unknown>,
  args: unknown,
  overrides: Record<string, string> = {}
): string => {
  const call = plainCall(spec, args, overrides);
  const line = `createRoot(element).render(${call});`;
  return line.length <= WIDTH ? line : `createRoot(element).render(\n  ${call}\n);`;
};

/**
 * The snippet for a story as it stands now: its current settings (so changing a control changes
 * the code), written for whichever form of the component is being shown. A story that shows
 * several settings together gets one line of code for each.
 */
export const storySnippet = (context: {
  title: string;
  args: Record<string, unknown>;
  parameters: Record<string, unknown>;
  globals: Record<string, unknown>;
}): string => {
  const component = context.title.split('/').pop() ?? context.title;
  const spec = context.parameters.plain as PlainSpec<unknown> | undefined;
  const overrides = (context.parameters.snippet ?? {}) as SnippetOverrides;
  const plain = spec !== undefined && context.globals.renderer === 'plain';
  if (overrides.code) return overrides.code[plain ? 'plain' : 'react'];

  const each = settingsOf(context.args, context.parameters);
  if (!each) {
    return plain
      ? plainSnippet(spec, context.args, overrides.plain)
      : reactSnippet(component, context.args, overrides.react);
  }
  if (!plain) {
    return each.map((settings) => reactSnippet(component, settings, overrides.react)).join('\n');
  }
  const calls = each.map((settings) => `  ${plainCall(spec, settings, overrides.plain)},`);
  return `createRoot(element).render([\n${calls.join('\n')}\n]);`;
};
