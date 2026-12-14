/**
 * How a story is drawn.
 *
 * A story is a component and its settings. `drawStory` draws it once, or several times when the
 * story asks: one per entry of `parameters.each`, or the same one in a box of each width in
 * `parameters.widths`. What was drawn is then recorded and checked by `recording.ts`.
 */
import type { Decorator } from '@storybook/react-vite';
import {
  type ComponentType,
  type CSSProperties,
  createElement,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { beginRecording } from './recording';

/**
 * Several settings shown together in one example (`parameters.each`): every design in a row, every
 * state one under the other. Each entry is laid over the story's own settings, so one example
 * documents and tests a whole axis of the component.
 */
export type Each<TArgs> = ReadonlyArray<Partial<TArgs>>;

type Args = Record<string, unknown>;

/**
 * What a story draws, as the component's props: one set, or one per entry of `parameters.each`.
 *
 * `parameters.toProps` is for a component whose stories have controls that are not props one to
 * one (the table's feature switches are entries of its schema): it turns a story's settings into
 * props. What is drawn and the code under the example are both made from the result.
 */
export const propsOf = (
  args: Args,
  parameters: Record<string, unknown>
): { one: Args; each: Args[] | undefined } => {
  const toProps = (parameters.toProps ?? ((settings: Args) => settings)) as (a: Args) => Args;
  const each = parameters.each as Each<Args> | undefined;
  return { one: toProps(args), each: each?.map((entry) => toProps({ ...args, ...entry })) };
};

const Drawn = ({
  Story,
  context,
}: {
  Story: Parameters<Decorator>[0];
  context: Parameters<Decorator>[1];
}) => {
  const component = context.component as ComponentType<Args> | undefined;
  const root = useRef<HTMLDivElement>(null);
  // Settings pushed in while the story runs (an `update` step), laid over the story's own.
  const [pushed, setPushed] = useState<Args>({});

  useLayoutEffect(() => {
    if (!root.current) return;
    beginRecording(context.id, root.current, (patch) =>
      // Applied at once, so the step can be recorded as soon as it returns.
      flushSync(() => setPushed((before) => ({ ...before, ...patch })))
    );
  }, [context.id]);

  // A component that fills the width (`layout: 'padded'`) has its examples one under the other;
  // a centred one has them in a row.
  const fill = context.parameters.layout !== 'centered';
  // `parameters.widths`: the same story in a box of each width, for a component that responds to
  // the width of what it is in.
  const widths = context.parameters.widths as number[] | undefined;

  const { one, each } = propsOf({ ...context.args, ...pushed }, context.parameters);
  const several: { props: Args; width?: string }[] | undefined =
    widths?.map((width) => ({ props: one, width: `${width}px` })) ??
    each?.map((props) => ({ props }));

  const draw = () => {
    if (!several || !component) return <Story args={one} />;
    // A full-width component, and anything shown at a set width, gets a box of its own.
    const boxed = fill || Boolean(widths);
    const drawn = several.map(({ props, width }) => {
      const example = createElement(component, props);
      if (!boxed) return example;
      const style = width ? ({ width } as CSSProperties) : undefined;
      return createElement('div', { className: 'kit-item', 'data-width': width, style }, example);
    });
    return createElement('div', { className: fill ? 'kit-stack' : 'kit-row' }, ...drawn);
  };

  // What is inside this element is what gets recorded.
  return (
    <div ref={root} className='kit-story' data-fill={fill || undefined}>
      {draw()}
    </div>
  );
};

export const drawStory: Decorator = (Story, context) => <Drawn Story={Story} context={context} />;
