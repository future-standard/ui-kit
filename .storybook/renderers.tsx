/**
 * Every story is drawn by React and with no framework, and the two are compared.
 *
 * The kit offers each component both ways from one description. A stories file says how to build
 * its framework-free component from a story's settings (`parameters.plain`); this file does the
 * rest for every component:
 *
 *  - `drawWithBoth` draws the story with React and with the kit's plain-DOM renderer. Only the
 *    one chosen on the toolbar is shown; the other is drawn out of sight.
 *  - `checkRenderersMatch` runs after every story and fails it if the two drew different markup.
 *
 * So a story needs no rendering code and no test code to be a React-versus-plain test, and a
 * reader of the docs sees one component, not two.
 */
import { toViewChild, type ViewChild } from '@future-standard-ui/view';
import { createRoot, type ViewRoot } from '@future-standard-ui/view/dom';
import { diffLines, serialize } from '@future-standard-ui/view/testing';
import type { Decorator } from '@storybook/react-vite';
import { useLayoutEffect, useRef } from 'react';
import { expect } from 'storybook/test';

/** How a stories file says what its component is with no framework. */
export type PlainSpec<TArgs> = {
  /** The framework-free component's name as written in code, e.g. `describeButton`. */
  name: string;
  /** The framework-free component. */
  describe: (options: never, children?: never) => ViewChild;
  /** Its two arguments (options, then content), from a story's settings. */
  from: (args: TArgs) => [options: object, children?: unknown];
  /** For a story that is more than one component: the whole description, in place of the above. */
  view?: (args: TArgs) => ViewChild;
};

/** Which renderer the toolbar asks to see. Tests ask for both. */
export type RendererChoice = 'react' | 'plain' | 'both';

/** A story's framework-free description, from its settings. */
export const describeStory = (spec: PlainSpec<unknown>, args: unknown): ViewChild => {
  if (spec.view) return spec.view(args);
  const [options, children] = spec.from(args);
  return spec.describe(options as never, toViewChild(children) as never);
};

/** A description drawn by the plain-DOM renderer. React only provides the empty element. */
const Plain = ({ view }: { view: ViewChild }) => {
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

  return <div ref={host} data-renderer='plain' />;
};

export const drawWithBoth: Decorator = (Story, context) => {
  const spec = context.parameters.plain as PlainSpec<unknown> | undefined;
  if (!spec) return <Story />;

  const show = (context.globals.renderer ?? 'react') as RendererChoice;
  return (
    <div className='renderers' data-show={show}>
      <figure hidden={show === 'plain'}>
        <figcaption>React</figcaption>
        <div data-renderer='react'>
          <Story />
        </div>
      </figure>
      <figure hidden={show === 'react'}>
        <figcaption>No framework</figcaption>
        <Plain view={describeStory(spec, context.args)} />
      </figure>
    </div>
  );
};

/** Runs after every story (and after its `play` function): both renderers must have drawn the same. */
export const checkRenderersMatch = async ({
  canvasElement,
  parameters,
}: {
  canvasElement: HTMLElement;
  parameters: Record<string, unknown>;
}) => {
  if (!parameters.plain) return;
  const react = canvasElement.querySelector('[data-renderer="react"]');
  const plain = canvasElement.querySelector('[data-renderer="plain"]');
  if (!react || !plain) return;

  await expect(
    diffLines(serialize(react), serialize(plain)),
    'React (-) and the framework-free renderer (+) drew different markup'
  ).toEqual([]);
};
