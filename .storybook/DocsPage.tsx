/**
 * The page every component gets, in one fixed order: what it is, how to install it, how to import
 * it, its props, a few examples with their code, and how it is used with other components.
 *
 * Nothing on the page is written per component. It is built from the component's types and
 * comments, the stories, and the kit's conventions (a component in `packages/button` is installed
 * as `@future-standard-ui/button`, and its framework-free form is `@future-standard-ui/button/core`).
 *
 * The kit offers every component with React and with no framework. The switch at the top chooses
 * which of the two the page speaks: the imports, the code under each example, and the renderer
 * that draws the examples. (The code itself comes from `snippets.ts`, through `docs.source` in
 * the preview file.)
 */
import {
  Canvas,
  Controls,
  Description,
  DocsContext,
  Primary,
  Source,
  Subtitle,
  Title,
} from '@storybook/addon-docs/blocks';
import { useContext, useState } from 'react';
import { UPDATE_GLOBALS } from 'storybook/internal/core-events';
import type { PlainSpec } from './renderers';

type Flavour = 'react' | 'plain';

/** What the page needs to know about the component that the conventions do not already say. */
type KitParameters = {
  /** Extra stylesheets a page without React has to load, beyond the component's own. */
  styles?: string[];
};

const SCOPE = '@future-standard-ui';

export const KitDocsPage = () => {
  const context = useContext(DocsContext);
  const stories = context.componentStories();
  const [first] = stories;
  const [flavour, setFlavour] = useState<Flavour>(() =>
    context.getStoryContext(first).globals.renderer === 'plain' ? 'plain' : 'react'
  );
  if (!first) return null;

  const choose = (next: Flavour) => {
    setFlavour(next);
    // The examples on the page are drawn by the matching renderer.
    context.channel.emit(UPDATE_GLOBALS, { globals: { renderer: next } });
  };

  const component = first.title.split('/').pop() ?? first.title;
  const folder = /packages\/([^/]+)\//.exec(String(first.parameters.fileName))?.[1] ?? '';
  const packageName = `${SCOPE}/${folder}`;
  const spec = first.parameters.plain as PlainSpec<unknown> | undefined;
  const kit = (first.parameters.kit ?? {}) as KitParameters;
  const styles = [...(kit.styles ?? []), `${packageName}/styles.css`];

  const imports: Record<Flavour, string> = {
    react: `import { ${component} } from '${packageName}';`,
    plain: [
      `import { ${spec?.name} } from '${packageName}/core';`,
      `import { createRoot } from '${SCOPE}/view/dom';`,
      '',
      `import '${SCOPE}/theme/styles.css';`,
      ...styles.map((sheet) => `import '${sheet}';`),
    ].join('\n'),
  };

  // The page shows the examples a reader needs. A story tagged `!autodocs` is a state kept for
  // the tests (a behaviour, an edge case): it runs and is compared like any other, off the page.
  const shown = stories.filter((story) => story.tags.includes('autodocs'));
  const examples = shown.filter((story) => !story.tags.includes('composition')).slice(1);
  const compositions = shown.filter((story) => story.tags.includes('composition'));
  const section = (story: (typeof stories)[number]) => (
    <section key={story.id} className='kit-example'>
      <h3 id={story.id}>{story.name}</h3>
      <Description of={story.moduleExport} />
      <Canvas of={story.moduleExport} sourceState='shown' />
    </section>
  );

  return (
    <>
      <Title />
      <Subtitle />
      <Description />

      {spec && (
        <fieldset className='kit-flavour' aria-label='Show this page for'>
          <button type='button' aria-pressed={flavour === 'react'} onClick={() => choose('react')}>
            React
          </button>
          <button type='button' aria-pressed={flavour === 'plain'} onClick={() => choose('plain')}>
            No framework
          </button>
        </fieldset>
      )}

      <Primary />

      <h2 id='installation'>Installation</h2>
      <Source code={`pnpm add ${packageName}`} language='bash' />

      <h2 id='import'>Import</h2>
      <Source code={imports[flavour]} language='typescript' />
      {flavour === 'plain' && (
        <p>
          The component describes itself as plain data and{' '}
          <code>createRoot(element).render(…)</code> draws it. Draw again when something changes:
          the same elements are updated in place.
        </p>
      )}

      <h2 id='props'>Props</h2>
      {flavour === 'plain' && (
        <p>
          With no framework these are the options of <code>{spec?.name}</code>, with three more in
          place of native props: <code>onClick</code>, <code>class</code> and <code>attrs</code>.
        </p>
      )}
      <Controls />

      {examples.length > 0 && <h2 id='examples'>Examples</h2>}
      {examples.map(section)}

      {compositions.length > 0 && (
        <>
          <h2 id='used-together'>Used together</h2>
          {compositions.map(section)}
        </>
      )}
    </>
  );
};
