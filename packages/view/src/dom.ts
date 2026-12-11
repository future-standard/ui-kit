/**
 * Draw descriptions as real elements, and update them in place.
 *
 * `createRoot(container).render(view)` can be called as often as the view changes. Each call
 * compares the new description with the one drawn before and changes only what differs, so
 * elements keep their identity: keyboard focus, scroll position and text selection survive an
 * update, and a row that moves is moved rather than rebuilt.
 *
 * This is generic: it knows nothing about any component. Every kit component's plain-DOM form is
 * its description drawn by this.
 *
 * ```ts
 * const root = createRoot(document.querySelector('#save'));
 * root.render(describeButton({ onClick: save }, 'Save'));
 * ```
 */
import {
  type FlatChild,
  flattenChildren,
  isViewForeign,
  type ViewChild,
  type ViewElement,
  type ViewProps,
} from './view';

/** A record without its `undefined` entries: an attribute or style that is absent is not drawn. */
const defined = (record: Record<string, string | undefined>): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(record)) {
    if (value !== undefined) out[name] = value;
  }
  return out;
};

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const EVENT_TYPES = ['click', 'change'] as const;
type EventType = (typeof EVENT_TYPES)[number];

/** A description together with the node drawn from it. */
type Drawn = { view: FlatChild; node: Node; children: Drawn[] };

/** The description each element was last drawn from. Handlers are looked up here at event time. */
const drawnFrom = new WeakMap<Element, ViewElement>();
const listening = new WeakMap<Element, Set<EventType>>();

const keyOf = (view: FlatChild): string | undefined =>
  typeof view === 'string' ? undefined : view.key;

/** Can the node drawn for `a` be reused to show `b`? */
const sameKind = (a: FlatChild, b: FlatChild): boolean => {
  if (typeof a === 'string' || typeof b === 'string') return typeof a === typeof b;
  if (isViewForeign(a) || isViewForeign(b)) {
    return isViewForeign(a) && isViewForeign(b) && a.foreign === b.foreign;
  }
  return a.tag === b.tag;
};

const applyProps = (element: Element, props: ViewProps = {}, previous: ViewProps = {}): void => {
  const input = element as HTMLInputElement;
  // Always written, even when unchanged: the browser may have toggled the input since the last draw.
  if (props.checked !== undefined) input.checked = props.checked;
  if (props.indeterminate !== undefined || previous.indeterminate !== undefined) {
    input.indeterminate = props.indeterminate ?? false;
  }
  if (props.disabled !== undefined || previous.disabled !== undefined) {
    input.disabled = props.disabled ?? false;
  }
};

const dispatch = (event: Event): void => {
  const element = event.currentTarget as Element;
  const handler = drawnFrom.get(element)?.on?.[event.type as EventType];
  if (handler) {
    const input = element as Partial<HTMLInputElement>;
    handler({
      checked: typeof input.checked === 'boolean' ? input.checked : undefined,
      value: typeof input.value === 'string' ? input.value : undefined,
    });
  }
  // Inputs are controlled: show what the latest description says, not what the browser toggled.
  // If the handler changed state, the component has already been redrawn and this is a no-op.
  const latest = drawnFrom.get(element);
  if (latest?.props) applyProps(element, latest.props);
};

const applyElement = (element: Element, previous: ViewElement | undefined, next: ViewElement) => {
  const before = defined(previous?.attrs ?? {});
  const after = defined(next.attrs ?? {});
  for (const name of Object.keys(before)) {
    if (!(name in after)) element.removeAttribute(name);
  }
  for (const [name, value] of Object.entries(after)) {
    if (before[name] !== value) element.setAttribute(name, value);
  }

  const styleBefore = defined(previous?.style ?? {});
  const styleAfter = defined(next.style ?? {});
  const style = (element as HTMLElement).style;
  for (const name of Object.keys(styleBefore)) {
    if (!(name in styleAfter)) style.removeProperty(name);
  }
  for (const [name, value] of Object.entries(styleAfter)) {
    if (styleBefore[name] !== value) style.setProperty(name, value);
  }
  if (element.getAttribute('style') === '') element.removeAttribute('style');

  applyProps(element, next.props, previous?.props);

  for (const type of EVENT_TYPES) {
    if (!next.on?.[type]) continue;
    let types = listening.get(element);
    if (!types) {
      types = new Set();
      listening.set(element, types);
    }
    if (!types.has(type)) {
      element.addEventListener(type, dispatch);
      types.add(type);
    }
  }
  drawnFrom.set(element, next);
};

const create = (view: FlatChild, namespace: string | undefined): Drawn => {
  if (typeof view === 'string') {
    return { view, node: document.createTextNode(view), children: [] };
  }
  if (isViewForeign(view)) {
    const node =
      view.foreign instanceof Node
        ? view.foreign
        : document.createTextNode(
            view.foreign === null || view.foreign === undefined ? '' : String(view.foreign)
          );
    return { view, node, children: [] };
  }
  const ns = view.tag === 'svg' ? SVG_NAMESPACE : namespace;
  const element = ns ? document.createElementNS(ns, view.tag) : document.createElement(view.tag);
  applyElement(element, undefined, view);
  return {
    view,
    node: element,
    children: reconcile(element, [], flattenChildren(view.children), ns),
  };
};

const update = (drawn: Drawn, view: FlatChild, namespace: string | undefined): Drawn => {
  if (typeof view === 'string') {
    if (drawn.view !== view) drawn.node.nodeValue = view;
    return { view, node: drawn.node, children: [] };
  }
  if (isViewForeign(view)) return { view, node: drawn.node, children: [] };
  const element = drawn.node as Element;
  const ns = view.tag === 'svg' ? SVG_NAMESPACE : namespace;
  applyElement(element, drawn.view as ViewElement, view);
  return {
    view,
    node: element,
    children: reconcile(element, drawn.children, flattenChildren(view.children), ns),
  };
};

/**
 * Make `parent`'s children match `next`. Keyed children are matched by key wherever they are;
 * unkeyed children are matched in order while they are the same kind.
 */
const reconcile = (
  parent: Element,
  previous: Drawn[],
  next: FlatChild[],
  namespace: string | undefined
): Drawn[] => {
  const keyed = new Map<string, Drawn>();
  const unkeyed: Drawn[] = [];
  for (const drawn of previous) {
    const key = keyOf(drawn.view);
    if (key === undefined) unkeyed.push(drawn);
    else keyed.set(key, drawn);
  }

  let nextUnkeyed = 0;
  const result: Drawn[] = [];
  for (const view of next) {
    const key = keyOf(view);
    let reusable: Drawn | undefined;
    if (key !== undefined) {
      const candidate = keyed.get(key);
      if (candidate && sameKind(candidate.view, view)) {
        reusable = candidate;
        keyed.delete(key);
      }
    } else if (nextUnkeyed < unkeyed.length && sameKind(unkeyed[nextUnkeyed].view, view)) {
      reusable = unkeyed[nextUnkeyed];
      nextUnkeyed += 1;
    }
    result.push(reusable ? update(reusable, view, namespace) : create(view, namespace));
  }

  for (const drawn of keyed.values()) parent.removeChild(drawn.node);
  for (let index = nextUnkeyed; index < unkeyed.length; index += 1) {
    parent.removeChild(unkeyed[index].node);
  }

  // Put the nodes in order, moving only the ones that are out of place.
  let expected = parent.firstChild;
  for (const drawn of result) {
    if (drawn.node === expected) expected = expected.nextSibling;
    else parent.insertBefore(drawn.node, expected);
  }
  return result;
};

export type ViewRoot = {
  /** Draw a description, or update what is there to match a new one. */
  render: (view: ViewChild) => void;
  /** Remove everything this root drew. */
  destroy: () => void;
};

/** Take over `container`: its existing content is replaced on the first render. */
export const createRoot = (container: Element): ViewRoot => {
  let drawn: Drawn[] | undefined;
  return {
    render: (view) => {
      if (!drawn) {
        container.replaceChildren();
        drawn = [];
      }
      const document = container.ownerDocument;
      const focused = document.activeElement;
      const hadFocus = focused !== null && container.contains(focused);

      drawn = reconcile(container, drawn, flattenChildren([view]), undefined);

      // Moving an element (a re-sorted row, say) drops focus in the browser. Give it back.
      if (hadFocus && focused !== document.activeElement && focused.isConnected) {
        (focused as HTMLElement).focus?.();
      }
    },
    destroy: () => {
      container.replaceChildren();
      drawn = undefined;
    },
  };
};
