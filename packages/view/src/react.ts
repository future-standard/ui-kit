/**
 * Draw descriptions with React.
 *
 * A kit component describes what to show as plain data (`ViewElement`); this turns a description
 * into React elements. It is the whole of the React-specific rendering logic: everything about
 * *what* a component contains lives in the framework-free code.
 *
 * This is generic: it knows nothing about any component. Every React component in the kit is its
 * description drawn by this, with the consumer's own props layered on top:
 *
 * ```tsx
 * export const Button = ({ children, ...props }: ButtonProps) => {
 *   const { options, rest } = splitButtonOptions(props);
 *   return renderView(describeButton(options, foreign(children)), rest);
 * };
 * ```
 */
import {
  type ChangeEvent,
  type CSSProperties,
  createElement,
  Fragment,
  type ReactElement,
  type ReactNode,
} from 'react';
import { classNames, isViewElement, isViewForeign, type ViewChild, type ViewElement } from './view';

/** HTML / SVG attribute names React spells differently. Everything else passes through. */
const REACT_NAMES: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  datetime: 'dateTime',
  tabindex: 'tabIndex',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
};

const camelCase = (name: string) =>
  name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

const toProps = (view: ViewElement): Record<string, unknown> => {
  const props: Record<string, unknown> = {};
  if (view.key !== undefined) props.key = view.key;

  for (const [name, value] of Object.entries(view.attrs ?? {})) {
    if (value !== undefined) props[REACT_NAMES[name] ?? name] = value;
  }

  const style: Record<string, string> = {};
  for (const [name, value] of Object.entries(view.style ?? {})) {
    // Custom properties keep their name; real properties use React's camelCase.
    if (value !== undefined) style[name.startsWith('--') ? name : camelCase(name)] = value;
  }
  if (Object.keys(style).length > 0) props.style = style;

  const { checked, indeterminate, disabled } = view.props ?? {};
  const { click, change } = view.on ?? {};
  if (disabled !== undefined) props.disabled = disabled;
  if (checked !== undefined) {
    props.checked = checked;
    if (!change) props.readOnly = true;
  }
  if (indeterminate !== undefined) {
    // There is no `indeterminate` attribute; it is element state, set once the element exists.
    props.ref = (element: HTMLInputElement | null) => {
      if (element) element.indeterminate = indeterminate;
    };
  }
  if (click) props.onClick = () => click({});
  if (change) {
    props.onChange = (event: ChangeEvent<HTMLInputElement>) =>
      change({ checked: event.currentTarget.checked, value: event.currentTarget.value });
  }
  return props;
};

/** Children as a flat list of React nodes, so React never sees an unkeyed nested array. */
const collect = (children: readonly unknown[] | undefined, out: ReactNode[] = []): ReactNode[] => {
  for (const child of children ?? []) {
    if (Array.isArray(child)) collect(child, out);
    else if (isViewForeign(child)) out.push(child.foreign as ReactNode);
    else if (isViewElement(child)) out.push(renderView(child));
    else out.push(child as ReactNode);
  }
  return out;
};

/** What a React component layers over the element a description draws. */
export type ViewOverrides = {
  className?: string;
  style?: CSSProperties;
  [prop: string]: unknown;
};

/**
 * One described element, and everything inside it, as React elements. `overrides` are the
 * consumer's own props for that element: `className` and `style` are merged, the rest win.
 */
export const renderView = (view: ViewElement, overrides: ViewOverrides = {}): ReactElement => {
  const { className, style, ...rest } = overrides;
  const props = toProps(view);
  if (className) props.className = classNames(props.className, className);
  if (style) props.style = { ...(props.style as CSSProperties | undefined), ...style };
  Object.assign(props, rest);
  return createElement(view.tag, props, ...collect(view.children));
};

/**
 * Anything a cell, slot or drawer may return, as a React node. Descriptions are drawn; React
 * nodes pass through untouched, so framework-free cells and hand-written React cells can be
 * registered side by side.
 */
export const toReactNode = (content: ReactNode | ViewChild): ReactNode => {
  if (isViewElement(content)) return renderView(content);
  if (isViewForeign(content)) return content.foreign as ReactNode;
  if (Array.isArray(content)) return createElement(Fragment, null, ...collect(content));
  return content as ReactNode;
};
