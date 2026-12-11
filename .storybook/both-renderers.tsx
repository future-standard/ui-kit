/**
 * Every story is drawn twice: by React, and with no framework.
 *
 * The kit offers each component both ways from one description. A stories file says how to
 * describe its component from a story's settings (`parameters.describe`); this file does the
 * rest for every component:
 *
 *  - `bothRenderers` draws the React component and, beside it, the framework-free description
 *    with the kit's plain-DOM renderer;
 *  - `checkRenderersMatch` runs after every story and fails it if the two drew different markup.
 *
 * So a story needs no rendering code and no test code to be a React-versus-plain test.
 */
import type { ViewChild } from '@future-standard-ui/view';
import { createRoot, type ViewRoot } from '@future-standard-ui/view/dom';
import { diffLines, serialize } from '@future-standard-ui/view/testing';
import type { Decorator } from '@storybook/react-vite';
import { useLayoutEffect, useRef } from 'react';
import { expect } from 'storybook/test';

/** How a stories file describes its component with no framework, from a story's settings. */
export type Describe<TArgs> = (args: TArgs) => ViewChild;

/** Which renderer the toolbar asks for. */
export type RendererChoice = 'both' | 'react' | 'plain';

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

export const bothRenderers: Decorator = (Story, context) => {
  const describe = context.parameters.describe as Describe<unknown> | undefined;
  if (!describe) return <Story />;

  const show = (context.globals.renderer ?? 'both') as RendererChoice;
  return (
    <div className='renderers'>
      {show !== 'plain' && (
        <figure>
          <figcaption>React</figcaption>
          <div data-renderer='react'>
            <Story />
          </div>
        </figure>
      )}
      {show !== 'react' && (
        <figure>
          <figcaption>No framework</figcaption>
          <Plain view={describe(context.args)} />
        </figure>
      )}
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
  if (!parameters.describe) return;
  const react = canvasElement.querySelector('[data-renderer="react"]');
  const plain = canvasElement.querySelector('[data-renderer="plain"]');
  // The toolbar is showing one renderer only: there is nothing to compare.
  if (!react || !plain) return;

  await expect(
    diffLines(serialize(react), serialize(plain)),
    'React (-) and the framework-free renderer (+) drew different markup'
  ).toEqual([]);
};
