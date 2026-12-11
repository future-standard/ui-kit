/**
 * What a story drew, written down, and checked.
 *
 * Every story is recorded as text: the markup it drew at first, then, for a story with scripted
 * steps, what each step changed and which callbacks it fired. That recording is checked twice
 * after every story:
 *
 *  - **React against no framework.** When both forms are drawn (the tests draw both), their
 *    recordings must be the same, line for line.
 *  - **Now against before.** In a test run the recording must equal the file kept beside the
 *    package's stories (`packages/<name>/baselines/<story id>.txt`), so a change over time is
 *    noticed. Record the files again on purpose with `pnpm test:stories -u` and review the diff.
 *
 * A stories file needs no code for any of this. A story that clicks through a sequence says so
 * with `play: steps([...])`.
 */
import { diffLines, serialize } from '@future-standard-ui/view/testing';
import { act } from 'react';
import { expect } from 'storybook/test';

export type FormName = 'react' | 'plain';

/** A form of the component that is on the page. */
export type Form = { name: FormName; root: HTMLElement };

type Settings = Record<string, unknown>;

/** Give the story new settings, laid over its own: both forms, or one. */
type Update = (patch: Settings, form?: FormName) => void;

type Running = {
  forms: Form[];
  update: Update;
  /** Per form: the recording so far, and the markup as it was last written down. */
  records: Map<FormName, { lines: string[]; seen: string[] }>;
};

const running = new Map<string, Running>();

/** The forms drawn inside an element: one in Storybook, both in a test run. */
export const formsIn = (container: HTMLElement): Form[] =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-renderer]')).map((root) => ({
    name: root.dataset.renderer as FormName,
    root,
  }));

/** Called when a story has been drawn (`renderers.tsx`): the recording starts with what is there. */
export const beginRecording = (id: string, container: HTMLElement, update: Update): void => {
  const forms = formsIn(container);
  const records: Running['records'] = new Map();
  for (const form of forms) {
    const seen = serialize(form.root);
    records.set(form.name, { lines: ['## initial', ...seen], seen });
  }
  running.set(id, { forms, update, records });
};

const story = (id: string): Running => {
  const found = running.get(id);
  if (!found) throw new Error(`No story with id "${id}" is drawn`);
  return found;
};

/**
 * New settings pushed into a story while it runs, as a screen would after a fetch or a state
 * change: `updateStory(context.id, { status: 'idle' })` in a `play` function. Both forms get them.
 */
export const updateStory = (id: string, patch: Settings): void => story(id).update(patch);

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
      /** Push new settings, as a screen would after a fetch or a controlled state change. */
      update: Settings;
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

/** Do something to the page and wait until React has drawn the result. */
const settle = async (action: () => void): Promise<void> => {
  const testing = (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT;
  if (testing && typeof act === 'function') {
    await act(async () => action());
  } else {
    action();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
};

/**
 * A `play` function that performs steps and records each one: the callbacks it fired (`! …`) and
 * the lines of markup it changed. Each form is driven on its own, so the recording says what
 * that form did.
 *
 * ```ts
 * play: steps([
 *   { label: 'sort by name', click: '[data-ui="table-sort-button"]' },
 *   { label: 'rows arrive', update: { data: rows } },
 * ]),
 * ```
 */
export const steps =
  (list: readonly Step[]) =>
  async (context: { id: string; args: object; parameters: Settings }): Promise<void> => {
    const { forms, update, records } = story(context.id);
    const reports = (context.parameters.report ?? {}) as Reports;

    for (const step of list) {
      for (const form of forms) {
        forgetCalls(context.args);
        await settle(() => {
          if ('click' in step) {
            const target = form.root.querySelectorAll<HTMLElement>(step.click)[step.nth ?? 0];
            if (!target) {
              throw new Error(
                `Step "${step.label}": no element for ${step.click} [${step.nth ?? 0}] in the ${form.name} form`
              );
            }
            target.click();
          } else {
            update(step.update, form.name);
          }
        });

        const record = records.get(form.name);
        if (!record) continue;
        const next = serialize(form.root);
        const changes = diffLines(record.seen, next);
        record.lines.push(
          '',
          `## ${step.label}`,
          ...callsOf(context.args, reports).map((call) => `! ${call}`),
          ...(changes.length > 0 ? changes : ['(markup unchanged)'])
        );
        record.seen = next;
      }
    }
  };

// ---- The checks ---------------------------------------------------------------------------------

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
  const found = running.get(id);
  if (!found) return;
  running.delete(id);

  const recordings = found.forms.map((form) => {
    const record = found.records.get(form.name) ?? { lines: [], seen: [] };
    // Anything changed outside scripted steps, by a hand-written `play` function.
    const changes = diffLines(record.seen, serialize(form.root));
    return changes.length > 0 ? [...record.lines, '', '## at the end', ...changes] : record.lines;
  });
  const [first, ...others] = recordings;
  if (!first) return;

  for (const other of others) {
    await expect(
      diffLines(first, other),
      'React (-) and the framework-free form (+) drew different markup'
    ).toEqual([]);
  }

  // `parameters.covers` says what the story is there to pin down; it heads the recorded file.
  const covers = typeof parameters.covers === 'string' ? [`# ${parameters.covers}`] : [];
  const header = [`# ${id.split('--').pop()}`, ...covers, ''];
  await matchBaseline(id, `${[...header, ...first].join('\n')}\n`);
};
