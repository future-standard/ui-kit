/**
 * What a story drew, written down, and checked.
 *
 * Every story is recorded as text: the markup it drew at first, then, for a story with scripted
 * steps, what each step changed and which callbacks it fired. After every story, in a test run,
 * the recording must equal the file kept beside the package's stories
 * (`packages/<name>/baselines/<story id>.txt`), so a change to what a component draws is noticed.
 * Record the files again on purpose with `pnpm test:stories -u` and review the diff.
 *
 * A stories file needs no code for any of this. A story that clicks through a sequence says so
 * with `play: steps([...])`.
 *
 * The recorded files do not depend on what drew the markup. They are the contract a port of a
 * component to another kit has to meet. Nor does this file: it is shared, unchanged, with the
 * vanilla kit. The one thing that differs there, waiting for what drew the story to catch up, is
 * in `settle.ts`.
 */
import { diffLines, serialize } from './serialize';
import { settle } from './settle';

type Settings = Record<string, unknown>;

/** What a scripted step can do to a story besides click in it (`drawStory.tsx` provides these). */
type Controls = {
  /** Give the story new settings, laid over its own. */
  update: (patch: Settings) => void;
  /** Resolves when the story's `respond` functions have finished, without their waits. */
  responded: () => Promise<void>;
};

type Running = Controls & {
  /** The element the story is drawn in. */
  root: HTMLElement;
  /** The recording so far. */
  lines: string[];
  /** The markup as it was last written down. */
  seen: string[];
};

const running = new Map<string, Running>();

/** Called when a story has been drawn (`drawStory.tsx`): the recording starts with what is there. */
export const beginRecording = (id: string, root: HTMLElement, controls: Controls): void => {
  const seen = serialize(root);
  running.set(id, { root, ...controls, lines: ['## initial', ...seen], seen });
};

// ---- Steps --------------------------------------------------------------------------------------

/** One scripted step. `label` heads its part of the recording. */
export type Step =
  | {
      label: string;
      /** Click the `nth` (default first) element matching this selector. */
      click: string;
      nth?: number;
    }
  | {
      label: string;
      /**
       * The `nth` (default first) picture matching this selector fails to load: its `error`
       * event fires, as when its URL answers with an error. No picture is fetched.
       */
      fail: string;
      nth?: number;
    }
  | {
      label: string;
      /** Push new settings, as a screen would after a fetch or a controlled state change. */
      update: Settings;
    }
  | {
      label: string;
      /**
       * Let the story's `respond` functions finish (`parameters.respond`): the rows a server
       * sends back arrive. The step does not sit through their waits.
       */
      wait: 'response';
    };

/** How a callback's call is written in a recording, by prop name (`parameters.report`). */
export type Reports = Record<string, (...args: never[]) => string>;

type Spy = ((...args: unknown[]) => unknown) & {
  mock: { calls: unknown[][]; invocationCallOrder: number[] };
  mockClear: () => void;
};
const isSpy = (value: unknown): value is Spy =>
  typeof value === 'function' && 'mock' in value && 'mockClear' in value;

/** The story's callbacks (`fn()` in its args) that were called, oldest first, as text. */
const callsOf = (args: object, reports: Reports): string[] =>
  Object.entries(args)
    .flatMap(([name, value]) =>
      isSpy(value)
        ? value.mock.calls.map((call, index) => ({
            order: value.mock.invocationCallOrder[index],
            text:
              (reports[name] as ((...args: unknown[]) => string) | undefined)?.(...call) ??
              [name, ...call.map((argument) => JSON.stringify(argument))].join(' '),
          }))
        : []
    )
    .sort((a, b) => a.order - b.order)
    .map((call) => call.text);

const forgetCalls = (args: object): void => {
  for (const value of Object.values(args)) if (isSpy(value)) value.mockClear();
};

/**
 * A `play` function that performs steps and records each one: the callbacks it fired (`! …`) and
 * the lines of markup it changed.
 *
 * ```ts
 * play: steps([
 *   { label: 'sort by name', click: '[data-ui="table-sort-button"]' },
 *   { label: 'rows arrive', update: { data: rows } },
 *   { label: 'the server answers', wait: 'response' },
 * ]),
 * ```
 */
export const steps =
  (list: readonly Step[]) =>
  async (context: { id: string; args: object; parameters: Settings }): Promise<void> => {
    const story = running.get(context.id);
    if (!story) throw new Error(`No story with id "${context.id}" is drawn`);
    const reports = (context.parameters.report ?? {}) as Reports;

    for (const step of list) {
      forgetCalls(context.args);
      await settle(() => {
        if ('click' in step || 'fail' in step) {
          const selector = 'click' in step ? step.click : step.fail;
          const target = story.root.querySelectorAll<HTMLElement>(selector)[step.nth ?? 0];
          if (!target) {
            throw new Error(`Step "${step.label}": no element for ${selector} [${step.nth ?? 0}]`);
          }
          if ('click' in step) target.click();
          else target.dispatchEvent(new Event('error'));
        } else if ('update' in step) {
          story.update(step.update);
        } else {
          return story.responded();
        }
      });

      const next = serialize(story.root);
      const changes = diffLines(story.seen, next);
      story.lines.push(
        '',
        `## ${step.label}`,
        ...callsOf(context.args, reports).map((call) => `! ${call}`),
        ...(changes.length > 0 ? changes : ['(markup unchanged)'])
      );
      story.seen = next;
    }
  };

// ---- The check ----------------------------------------------------------------------------------

/**
 * In a test run, compare text with a recorded file beside the package's stories and fail if it
 * differs. The test runner provides this (`.storybook/baselines.vitest.ts`); in Storybook itself
 * there is no file access, so nothing is compared.
 */
const matchBaseline = async (name: string, text: string): Promise<void> => {
  const record = (globalThis as { __kitBaseline?: (file: string, text: string) => Promise<void> })
    .__kitBaseline;
  await record?.(`../baselines/${name}.txt`, text);
};

/** Runs after every story (and after its `play` function). */
export const checkStory = async ({
  id,
  parameters,
}: {
  id: string;
  parameters: Settings;
}): Promise<void> => {
  const story = running.get(id);
  if (!story) return;
  running.delete(id);

  // Anything changed outside scripted steps, by a hand-written `play` function.
  const changes = diffLines(story.seen, serialize(story.root));
  const lines =
    changes.length > 0 ? [...story.lines, '', '## at the end', ...changes] : story.lines;

  // `parameters.covers` says what the story is there to pin down; it heads the recorded file.
  const covers = typeof parameters.covers === 'string' ? [`# ${parameters.covers}`] : [];
  const header = [`# ${id.split('--').pop()}`, ...covers, ''];
  await matchBaseline(id, `${[...header, ...lines].join('\n')}\n`);
};
