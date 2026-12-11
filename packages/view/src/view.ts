/**
 * Descriptions — plain data saying which elements to draw.
 *
 * A kit component never touches the page and never imports a framework. It returns a description;
 * a renderer (plain DOM, React, anything else) turns it into real elements. That keeps one
 * implementation of every component, and makes "two renderers draw the same thing" a property of
 * the design instead of something each renderer has to get right by hand.
 *
 * Rules:
 *  - `attrs` use real HTML / SVG attribute names (`class`, `colspan`, `datetime`, `stroke-width`).
 *    Renderers translate the few their framework spells differently.
 *  - `style` uses CSS property names (`min-width`, `--_pin-offset`).
 *  - `props` are the things that are element state rather than attributes.
 *  - Handlers are told what happened in neutral terms (`ViewEvent`), never given a framework event.
 *  - `undefined` attributes and styles are dropped by the renderer.
 */

/** What a handler is told about the interaction. Filled in by the renderer from its own event. */
export type ViewEvent = {
  /** For checkboxes, radios and switches: the state the user just asked for. */
  checked?: boolean;
  /** For inputs with a text value. */
  value?: string;
};

export type ViewHandler = (event: ViewEvent) => void;

export type ViewHandlers = {
  click?: ViewHandler;
  change?: ViewHandler;
};

/** Element state that is not an attribute. Re-applied on every draw, so inputs stay controlled. */
export type ViewProps = {
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
};

export type ViewAttributes = Record<string, string | undefined>;
export type ViewStyle = Record<string, string | undefined>;

export type ViewElement = {
  tag: string;
  /** Identity among siblings. Give one to anything that can be reordered, added or removed. */
  key?: string;
  attrs?: ViewAttributes;
  props?: ViewProps;
  style?: ViewStyle;
  on?: ViewHandlers;
  children?: ViewChild[];
};

/**
 * Content the core passes through untouched for the matching renderer to place: a React node in
 * the React renderer, a DOM node in the DOM renderer. This is how project-specific content (a
 * custom cell, a drawer) stays native to whichever renderer is in use.
 */
export type ViewForeign = { foreign: unknown; key?: string };

export type ViewChild =
  | ViewElement
  | ViewForeign
  | string
  | number
  | boolean
  | null
  | undefined
  | ViewChild[];

type ElementOptions = Omit<ViewElement, 'tag' | 'children'>;

/** Build an element description: `h('span', { attrs: { class: 'unit' } }, 'km')`. */
export const h = (
  tag: string,
  options?: ElementOptions | null,
  ...children: ViewChild[]
): ViewElement => {
  const element: ViewElement = { tag, ...options };
  if (children.length > 0) element.children = children;
  return element;
};

/** Wrap renderer-specific content so it can sit inside a description. */
export const foreign = (content: unknown, key?: string): ViewForeign =>
  key === undefined ? { foreign: content } : { foreign: content, key };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isViewElement = (value: unknown): value is ViewElement =>
  isObject(value) && typeof value.tag === 'string';

export const isViewForeign = (value: unknown): value is ViewForeign =>
  isObject(value) && Object.hasOwn(value, 'foreign');

/**
 * Content from outside the core, as a child a description can hold. Descriptions and text pass as
 * they are. Anything else is taken to be the renderer's own kind of content (a React node, a DOM
 * node) and is marked so the renderer places it untouched.
 */
export const toViewChild = (content: unknown): ViewChild => {
  if (content === null || content === undefined) return content;
  if (typeof content !== 'object') {
    return typeof content === 'string' ||
      typeof content === 'number' ||
      typeof content === 'boolean'
      ? content
      : null;
  }
  if (Array.isArray(content)) return content.map(toViewChild);
  return isViewElement(content) || isViewForeign(content) ? content : foreign(content);
};

/** A child once nesting and empty values are resolved. */
export type FlatChild = ViewElement | ViewForeign | string;

/**
 * Resolve a child list for drawing: nested arrays are flattened, `null` / `undefined` / booleans
 * are dropped, numbers become text and neighbouring text is joined into one run.
 */
export const flattenChildren = (children: readonly ViewChild[] | undefined): FlatChild[] => {
  const out: FlatChild[] = [];
  const visit = (child: ViewChild): void => {
    if (child === null || child === undefined || typeof child === 'boolean') return;
    if (Array.isArray(child)) {
      for (const nested of child) visit(nested);
      return;
    }
    if (typeof child === 'string' || typeof child === 'number') {
      const text = String(child);
      const last = out[out.length - 1];
      if (typeof last === 'string') out[out.length - 1] = last + text;
      else out.push(text);
      return;
    }
    out.push(child);
  };
  for (const child of children ?? []) visit(child);
  return out;
};

/** Join class names, leaving out anything empty: `classNames(styles.button, extra, on && styles.on)`. */
export const classNames = (...names: unknown[]): string =>
  names.filter((name) => typeof name === 'string' && name !== '').join(' ');
