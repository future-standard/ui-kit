/**
 * JSX for descriptions.
 *
 * A file that starts with `/** @jsxImportSource @future-standard-ui/view *\/` can write
 * descriptions as JSX (a package can also set `jsxImportSource` once in its `tsconfig.json`).
 * **It is not React.** The JSX compiles to calls to `jsx` below, which return the same plain
 * `ViewElement` objects `h()` builds: no components with state, no hooks, no rendering. A renderer
 * (React or plain DOM) draws the result later.
 *
 * What differs from React's JSX, on purpose:
 *  - attributes use their HTML names: `class`, `colspan`, `datetime`, `stroke-width`;
 *  - `style` takes CSS property names (`min-width`, `--_pin-offset`);
 *  - `onClick` and `onChange` receive a plain `ViewEvent` (`{ checked, value }`), never a
 *    framework event;
 *  - `checked`, `indeterminate` and `disabled` are element state, re-applied on every draw;
 *  - a function used as a tag is just called with its props; it cannot hold state.
 */
import type { ViewChild, ViewElement, ViewHandler, ViewProps, ViewStyle } from './view';

/** What a described element accepts in JSX. Any other name is written as an HTML attribute. */
export type ViewJsxProps = {
  key?: string;
  class?: string;
  style?: ViewStyle;
  children?: ViewChild;
  onClick?: ViewHandler;
  onChange?: ViewHandler;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  [attribute: string]: unknown;
};

/** A function used as a JSX tag: called once with its props, returns a description. */
export type ViewComponent = (props: never) => ViewChild;

const HANDLERS = { onClick: 'click', onChange: 'change' } as const;
const STATE: ReadonlySet<string> = new Set<keyof ViewProps>([
  'checked',
  'indeterminate',
  'disabled',
]);

export const jsx = (
  type: string | ViewComponent,
  config: Record<string, unknown>,
  key?: string | number
): ViewElement => {
  if (typeof type === 'function') {
    const props = key === undefined ? config : { ...config, key: String(key) };
    return (type as (props: unknown) => ViewChild)(props) as ViewElement;
  }

  const element: ViewElement = { tag: type };
  if (key !== undefined) element.key = String(key);

  for (const [name, value] of Object.entries(config)) {
    if (name === 'children') {
      element.children = [value as ViewChild];
    } else if (name === 'key') {
      if (value !== undefined) element.key = String(value);
    } else if (name === 'style') {
      if (value) element.style = value as ViewStyle;
    } else if (name in HANDLERS) {
      if (value) {
        element.on ??= {};
        element.on[HANDLERS[name as keyof typeof HANDLERS]] = value as ViewHandler;
      }
    } else if (STATE.has(name)) {
      if (value !== undefined) {
        element.props ??= {};
        element.props[name as keyof ViewProps] = Boolean(value);
      }
    } else if (value !== undefined && value !== null && value !== false) {
      // An attribute. `true` means present with no value.
      element.attrs ??= {};
      element.attrs[name] = value === true ? '' : String(value);
    }
  }
  return element;
};

/** Several children: the compiler passes them as an array, which a description already allows. */
export const jsxs = jsx;

/** `<>…</>`: just the children, with no element around them. */
export const Fragment = (props: { children?: ViewChild }): ViewChild => props.children ?? null;

// The JSX namespace is how TypeScript learns what tags and props are allowed.
export declare namespace JSX {
  type Element = ViewElement;
  type ElementType = string | ViewComponent;
  interface ElementChildrenAttribute {
    children: unknown;
  }
  interface IntrinsicAttributes {
    key?: string;
  }
  interface IntrinsicElements {
    [tag: string]: ViewJsxProps;
  }
}
