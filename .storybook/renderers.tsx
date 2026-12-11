/**
 * Every story can be drawn by React and with no framework.
 *
 * The kit offers each component both ways. A stories file says how its component is used with no
 * framework (`parameters.plain`); `drawForms` does the rest for every component: it draws the form
 * chosen on the toolbar (React, no framework, or both), and the tests ask for both.
 *
 * What was drawn is then recorded and checked by `recording.ts`. So a story needs no rendering
 * code and no test code to be a React-versus-plain test, and a reader of the docs sees one
 * component, not two.
 */
import { h, toViewChild, type ViewChild } from '@future-standard-ui/view';
import { createRoot, type ViewRoot } from '@future-standard-ui/view/dom';
import type { Decorator } from '@storybook/react-vite';
import { type ComponentType, createElement, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { beginRecording, type FormName } from './recording';

/**
 * How a stories file says what its component is with no framework.
 *
 * A component with no state of its own (a button) is *described*: `describe` is its framework-free
 * function and `from` maps a story's settings to its arguments. A component that keeps state (a
 * table) is *mounted*: `mount` puts it in an element and returns how to update and remove it.
 */
export type PlainSpec<TArgs> = {
  /** The framework-free function's name as written in code, e.g. `describeButton`, `mountTable`. */
  name: string;
} & (
  | {
      describe: (options: never, children?: never) => ViewChild;
      /** Its two arguments (options, then content), from a story's settings. */
      from: (args: TArgs) => [options: object, children?: unknown];
      /** For a story that is more than one component: the whole description. */
      view?: (args: TArgs) => ViewChild;
      mount?: undefined;
    }
  | {
      mount: (element: HTMLElement, args: TArgs) => Mounted<TArgs>;
      describe?: undefined;
    }
);

/** A mounted framework-free component: give it new settings, or take it off the page. */
export type Mounted<TArgs> = { update: (args: TArgs) => void; destroy: () => void };

/**
 * Several settings shown together in one example (`parameters.each`): every design in a row, every
 * state one under the other. Each entry is laid over the story's own settings, drawn in both forms
 * and compared like any other story, so one example documents and tests a whole axis of the
 * component.
 */
export type Each<TArgs> = ReadonlyArray<Partial<TArgs>>;

type Args = Record<string, unknown>;
type AnySpec = PlainSpec<never>;

/**
 * What a story draws, as the component's props: one set, or one per entry of `parameters.each`.
 *
 * `parameters.toProps` is for a component whose stories have controls that are not props one to
 * one (the table's feature switches are entries of its schema): it turns a story's settings into
 * props. Both forms and the code under the example are made from the result.
 */
export const propsOf = (
  args: Args,
  parameters: Record<string, unknown>
): { one: Args; each: Args[] | undefined } => {
  const toProps = (parameters.toProps ?? ((settings: Args) => settings)) as (a: Args) => Args;
  const each = parameters.each as Each<Args> | undefined;
  return { one: toProps(args), each: each?.map((entry) => toProps({ ...args, ...entry })) };
};

/** Which form the toolbar asks to see. Tests ask for both. */
export type RendererChoice = FormName | 'both';

/** A described component's description, from its props. */
const describeWith = (spec: AnySpec, props: Args): ViewChild => {
  if (!spec.describe) return null;
  if (spec.view) return spec.view(props as never);
  const [options, children] = spec.from(props as never);
  return spec.describe(options as never, toViewChild(children) as never);
};

/** Attributes for the element a form, or one of several examples, is drawn into. */
type Host = {
  'data-renderer'?: FormName;
  className?: string;
  'data-width'?: string;
  style?: { width: string };
};

/** A description drawn by the plain-DOM renderer. React only provides the empty element. */
const Described = ({ view, host: attrs }: { view: ViewChild; host: Host }) => {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<ViewRoot | null>(null);

  // No dependency list on purpose: draw again on every render, as a plain page would after any
  // change. The renderer updates the existing elements in place.
  useLayoutEffect(() => {
    if (!host.current) return;
    root.current ??= createRoot(host.current);
    root.current.render(view);
  });
  useLayoutEffect(
    () => () => {
      root.current?.destroy();
      root.current = null;
    },
    []
  );

  return <div ref={host} {...attrs} />;
};

/** A component that keeps state, mounted with no framework and given new props on every render. */
const MountedPlain = ({ spec, props, host: attrs }: { spec: AnySpec; props: Args; host: Host }) => {
  const host = useRef<HTMLDivElement>(null);
  const mounted = useRef<Mounted<never> | null>(null);

  const before = useRef<Args>({});

  useLayoutEffect(() => {
    if (!host.current || !spec.mount) return;
    // A setting that is no longer there is passed as `undefined`, which is what React does by
    // not passing it.
    const gone = Object.keys(before.current).filter((name) => !(name in props));
    const next = { ...Object.fromEntries(gone.map((name) => [name, undefined])), ...props };
    before.current = props;
    if (mounted.current) mounted.current.update(next as never);
    else mounted.current = spec.mount(host.current, next as never);
  });
  useLayoutEffect(
    () => () => {
      mounted.current?.destroy();
      mounted.current = null;
    },
    []
  );

  return <div ref={host} {...attrs} />;
};

const FORMS: FormName[] = ['react', 'plain'];

const Forms = ({
  Story,
  context,
}: {
  Story: Parameters<Decorator>[0];
  context: Parameters<Decorator>[1];
}) => {
  // A component that is React only so far has no `parameters.plain`: it is drawn, and recorded,
  // by React alone.
  const spec = context.parameters.plain as AnySpec | undefined;
  const component = context.component as ComponentType<Args> | undefined;
  const show = (context.globals.renderer ?? 'react') as RendererChoice;
  const wrapper = useRef<HTMLDivElement>(null);
  // Settings pushed in while the story runs (a scripted step, `updateStory`), kept per form.
  const [pushed, setPushed] = useState<Partial<Record<FormName, Args>>>({});

  // biome-ignore lint/correctness/useExhaustiveDependencies: a different form is a new recording.
  useLayoutEffect(() => {
    if (!wrapper.current) return;
    beginRecording(context.id, wrapper.current, (patch, form) =>
      // Applied at once, so a `play` function can look at the result on its next line.
      flushSync(() =>
        setPushed((before) => {
          const after = { ...before };
          for (const name of form ? [form] : FORMS) after[name] = { ...before[name], ...patch };
          return after;
        })
      )
    );
  }, [context.id, show]);

  // A component that fills the width (`layout: 'padded'`) has its examples one under the other;
  // a centred one has them in a row.
  const fill = context.parameters.layout !== 'centered';
  const group = fill ? 'kit-stack' : 'kit-row';
  // `parameters.widths`: the same story in a box of each width, for a component that responds to
  // the width of what it is in.
  const widths = context.parameters.widths as number[] | undefined;

  // Each form is drawn into an element marked `data-renderer`; what is inside the two is compared.
  const draw = (form: FormName) => {
    const { one, each } = propsOf({ ...context.args, ...pushed[form] }, context.parameters);
    const mark = { 'data-renderer': form } as const;
    const several: { props: Args; width?: string }[] | undefined =
      widths?.map((width) => ({ props: one, width: `${width}px` })) ??
      each?.map((props) => ({ props }));

    if (!several || !component) {
      if (form === 'react') {
        return (
          <div {...mark}>
            <Story args={one} />
          </div>
        );
      }
      if (!spec) return null;
      return spec.mount ? (
        <MountedPlain spec={spec} props={one} host={mark} />
      ) : (
        <Described host={mark} view={describeWith(spec, one)} />
      );
    }

    // A mounted component needs an element of its own, and so does a width. Then each example
    // gets a box, the same in both forms.
    const boxed = Boolean(spec?.mount || widths);
    const box = (width?: string): Host => ({
      className: 'kit-item',
      'data-width': width,
      style: width ? { width } : undefined,
    });

    if (form === 'react') {
      const drawn = several.map(({ props, width }) =>
        boxed
          ? createElement('div', box(width), createElement(component, props))
          : createElement(component, props)
      );
      return <div {...mark}>{createElement('div', { className: group }, ...drawn)}</div>;
    }
    if (!spec) return null;
    if (spec.mount) {
      const drawn = several.map(({ props, width }) =>
        createElement(MountedPlain, { spec, props, host: box(width) })
      );
      return <div {...mark}>{createElement('div', { className: group }, ...drawn)}</div>;
    }
    const drawn = several.map(({ props, width }) =>
      boxed
        ? h(
            'div',
            { attrs: { class: 'kit-item', 'data-width': width }, style: width ? { width } : {} },
            describeWith(spec, props)
          )
        : describeWith(spec, props)
    );
    return <Described host={mark} view={h('div', { attrs: { class: group } }, drawn)} />;
  };

  return (
    <div ref={wrapper} className='renderers' data-show={show} data-fill={fill || undefined}>
      {FORMS.filter((form) => (spec ? show === 'both' || show === form : form === 'react')).map(
        (form) => (
          <figure key={form}>
            <figcaption>{form === 'react' ? 'React' : 'No framework'}</figcaption>
            {draw(form)}
          </figure>
        )
      )}
    </div>
  );
};

export const drawForms: Decorator = (Story, context) => <Forms Story={Story} context={context} />;
