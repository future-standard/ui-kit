/**
 * How a story is drawn.
 *
 * A story is a component and its settings. `drawStory` draws it once, or once per entry of
 * `parameters.each` when the story asks. With `parameters.widths` it is drawn in a box that can
 * be made narrower and wider. What was drawn is then recorded and checked by `recording.ts`.
 *
 * It also plays the screen around the component when a story asks (`parameters.respond`): what
 * happens when the component reports something, such as a server sending back sorted rows. And
 * it can put a fixed bar across the top of the story's page (`parameters.page.topBar`).
 */
import type { Decorator } from '@storybook/react-vite';
import {
  type ComponentType,
  createElement,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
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

/** The narrowest the box goes, and how far an arrow key moves its edge. */
const NARROWEST = 240;
const NUDGE = 16;

/**
 * `parameters.widths`: the story in a box that can be made narrower and wider, for a component
 * that responds to the width of what it is in. Drag the box's edge (or move it with the arrow
 * keys), or press a button to jump to one of the widths the story names.
 *
 * The box is Storybook's. It is outside what is recorded: the component's markup is the same at
 * every width, and it is the stylesheet that responds.
 */
const Resizable = ({ widths, children }: { widths: number[]; children: ReactNode }) => {
  // The width asked for. None: as wide as there is room.
  const [asked, setAsked] = useState<number>();
  // The width the box has, which is less than what was asked when there is not the room.
  const [actual, setActual] = useState<number>();
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => setActual(Math.round(element.getBoundingClientRect().width));
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const element = box.current;
    if (!element) return;
    const edge = event.currentTarget;
    const { left } = element.getBoundingClientRect();
    const follow = (moved: globalThis.PointerEvent) =>
      setAsked(Math.max(NARROWEST, Math.round(moved.clientX - left)));
    const stop = () => {
      edge.removeEventListener('pointermove', follow);
      edge.removeEventListener('pointerup', stop);
      edge.removeEventListener('pointercancel', stop);
    };
    edge.setPointerCapture(event.pointerId);
    edge.addEventListener('pointermove', follow);
    edge.addEventListener('pointerup', stop);
    edge.addEventListener('pointercancel', stop);
    event.preventDefault();
  };

  const nudge = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowLeft' ? -NUDGE : event.key === 'ArrowRight' ? NUDGE : 0;
    if (step === 0 || actual === undefined) return;
    setAsked(Math.max(NARROWEST, actual + step));
    event.preventDefault();
  };

  return (
    <div className='kit-resizable'>
      <div className='kit-resizable-bar'>
        <span>Width</span>
        {widths.map((width) => (
          <button
            key={width}
            type='button'
            aria-pressed={actual === width}
            onClick={() => setAsked(width)}
          >
            {width}px
          </button>
        ))}
        <button
          type='button'
          aria-pressed={asked === undefined}
          onClick={() => setAsked(undefined)}
        >
          Full
        </button>
        <output>{actual === undefined ? '' : `${actual}px`}</output>
      </div>
      <div
        ref={box}
        className='kit-resizable-box'
        style={asked === undefined ? undefined : { width: `${asked}px` }}
      >
        {children}
        {/* biome-ignore lint/a11y/useSemanticElements: a splitter is a `separator` that takes focus; `<hr>` cannot be dragged. */}
        <div
          className='kit-resizable-edge'
          role='separator'
          aria-orientation='vertical'
          aria-label='Drag to change the width'
          aria-valuenow={actual}
          aria-valuemin={NARROWEST}
          tabIndex={0}
          onPointerDown={drag}
          onKeyDown={nudge}
        />
      </div>
    </div>
  );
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
  // `parameters.widths`: the story in a box that can be made narrower and wider (`Resizable`).
  const widths = context.parameters.widths as number[] | undefined;

  const { one, each } = propsOf({ ...context.args, ...pushed, ...played }, context.parameters);

  const draw = () => {
    if (!each || !component) return <Story args={one} />;
    const drawn = each.map((props) => {
      const example = createElement(component, props);
      // A full-width component gets a box of its own.
      return fill ? createElement('div', { className: 'kit-item' }, example) : example;
    });
    return createElement('div', { className: fill ? 'kit-stack' : 'kit-row' }, ...drawn);
  };

  // `parameters.page.topBar`: a bar of that height fixed across the top of the story's page, for
  // a component that has to stick under one. It is Storybook's, and is not recorded.
  const topBar = (context.parameters.page as { topBar?: string } | undefined)?.topBar;

  // What is inside `kit-story` is what gets recorded.
  const story = (
    <div ref={root} className='kit-story' data-fill={fill || undefined}>
      {draw()}
    </div>
  );

  return (
    <>
      {topBar && (
        <div className='kit-top-bar' style={{ height: topBar }}>
          A bar fixed across the top of the page, {topBar} high
        </div>
      )}
      {widths ? <Resizable widths={widths}>{story}</Resizable> : story}
    </>
  );
};

export const drawStory: Decorator = (Story, context) => <Drawn Story={Story} context={context} />;
