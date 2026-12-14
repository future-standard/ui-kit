/**
 * How a story is drawn.
 *
 * A story is a component and its settings. `drawStory` draws it once, or several times when the
 * story asks: one per entry of `parameters.each`, or the same one in a box of each width in
 * `parameters.widths`. What was drawn is then recorded and checked by `recording.ts`.
 *
 * It also plays the screen around the component when a story asks (`parameters.respond`): what
 * happens when the component reports something, such as a server sending back sorted rows. And
 * it can put a fixed bar across the top of the story's page (`parameters.page.topBar`).
 */
import type { Decorator } from '@storybook/react-vite';
import {
  type ComponentType,
  type CSSProperties,
  createElement,
  useLayoutEffect,
  useMemo,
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

/** What a `respond` function is handed: the story's settings, and the means to change them. */
export type Screen<TArgs> = {
  /** The story's settings as they stand now. */
  settings: TArgs;
  /** Give the component new settings, laid over its own: new state, new rows, a status. */
  update: (patch: Partial<TArgs>) => void;
  /**
   * Wait, as for an answer from a server. In Storybook the wait is real, so a reader sees the
   * loading state. A scripted `wait` step does not sit through it.
   */
  delay: (milliseconds: number) => Promise<void>;
};

type Reported<T> = T extends (...reported: infer A) => unknown ? A : never;

/**
 * What the screen around the component does when the component reports something
 * (`parameters.respond`), by the name of the callback. Storybook plays the screen, so nothing
 * else has to be running: a table whose rows are sorted by a server needs no server.
 *
 * ```ts
 * respond: {
 *   onSortingChange: async ({ update, delay }, sorting) => {
 *     update({ state: { sorting }, status: 'loading' });
 *     await delay(600);
 *     update({ data: sorted(devices, sorting), status: 'idle' });
 *   },
 * }
 * ```
 *
 * These are plain functions: no hooks, nothing that needs React.
 */
export type Respond<TArgs> = {
  [Name in keyof TArgs as NonNullable<TArgs[Name]> extends (...reported: never[]) => unknown
    ? Name
    : never]?: (
    screen: Screen<TArgs>,
    ...reported: Reported<NonNullable<TArgs[Name]>>
  ) => void | Promise<void>;
};

type Responder = (screen: Screen<Args>, ...reported: unknown[]) => void | Promise<void>;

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

  // The settings as they stand, for a `respond` function that runs later.
  const settings = useRef<Args>({});
  settings.current = { ...context.args, ...pushed };
  // The `respond` functions still at work, and the waits they are in.
  const working = useRef(new Set<Promise<void>>());
  const waits = useRef(new Set<() => void>());

  useLayoutEffect(() => {
    if (!root.current) return;
    beginRecording(context.id, root.current, {
      // Applied at once, so the step can be recorded as soon as it returns.
      update: (patch) => flushSync(() => setPushed((before) => ({ ...before, ...patch }))),
      // Cut every wait short until no `respond` function is still at work.
      responded: async () => {
        while (working.current.size > 0) {
          for (const end of [...waits.current]) end();
          await Promise.race([
            Promise.all([...working.current]),
            new Promise((resolve) => setTimeout(resolve, 0)),
          ]);
        }
      },
    });
  }, [context.id]);

  // `parameters.respond`: each callback it names is wrapped, so the story's own callback still
  // hears the call (and a recording still shows it), and then the screen's part is played.
  const respond = context.parameters.respond as Record<string, Responder> | undefined;
  const storyArgs = context.args as Args;
  const played = useMemo(() => {
    if (!respond) return {};
    const screen: Omit<Screen<Args>, 'settings'> = {
      update: (patch) => setPushed((before) => ({ ...before, ...patch })),
      delay: (milliseconds) =>
        new Promise<void>((resolve) => {
          const end = () => {
            clearTimeout(timer);
            waits.current.delete(end);
            resolve();
          };
          const timer = setTimeout(end, milliseconds);
          waits.current.add(end);
        }),
    };
    return Object.fromEntries(
      Object.entries(respond).map(([name, answer]) => [
        name,
        (...reported: unknown[]) => {
          (storyArgs[name] as ((...given: unknown[]) => void) | undefined)?.(...reported);
          const work = Promise.resolve(
            answer({ ...screen, settings: settings.current }, ...reported)
          ).finally(() => working.current.delete(work));
          working.current.add(work);
        },
      ])
    );
  }, [respond, storyArgs]);

  // A component that fills the width (`layout: 'padded'`) has its examples one under the other;
  // a centred one has them in a row.
  const fill = context.parameters.layout !== 'centered';
  // `parameters.widths`: the same story in a box of each width, for a component that responds to
  // the width of what it is in.
  const widths = context.parameters.widths as number[] | undefined;

  const { one, each } = propsOf({ ...context.args, ...pushed, ...played }, context.parameters);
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

  // `parameters.page.topBar`: a bar of that height fixed across the top of the story's page, for
  // a component that has to stick under one. It is Storybook's, and is not recorded.
  const topBar = (context.parameters.page as { topBar?: string } | undefined)?.topBar;

  // What is inside `kit-story` is what gets recorded.
  return (
    <>
      {topBar && (
        <div className='kit-top-bar' style={{ height: topBar }}>
          A bar fixed across the top of the page, {topBar} high
        </div>
      )}
      <div ref={root} className='kit-story' data-fill={fill || undefined}>
        {draw()}
      </div>
    </>
  );
};

export const drawStory: Decorator = (Story, context) => <Drawn Story={Story} context={context} />;
