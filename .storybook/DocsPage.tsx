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
  ArgTypes,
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
import { NAVIGATE_URL, UPDATE_GLOBALS } from 'storybook/internal/core-events';
import type { PlainSpec } from './renderers';
import { componentName } from './snippets';

type Flavour = 'react' | 'plain';

/** What the page needs to know about the component that the conventions do not already say. */
type KitParameters = {
  /** Extra stylesheets a page without React has to load, beyond the component's own. */
  styles?: string[];
  /**
   * For a component that is not one package with a `/core` entry (the table is several
   * packages): the packages to install and the import lines, for each form.
   */
  install?: Record<Flavour, string>;
  imports?: Record<Flavour, string>;
  /**
   * Controls on the first story that are not props (the table's feature switches change its
   * schema). The page shows the first story's controls under it, and leaves these out of Props.
   */
  switches?: string[];
  /**
   * Longer documents about the component, shown as pages under Guides: what the link says → the
   * page's id. They are markdown files in the repository (see `guides/`).
   */
  guides?: Record<string, string>;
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

  const component = componentName(first);
  const folder = /packages\/([^/]+)\//.exec(String(first.parameters.fileName))?.[1] ?? '';
  const packageName = `${SCOPE}/${folder}`;
  const spec = first.parameters.plain as PlainSpec<unknown> | undefined;
  const kit = (first.parameters.kit ?? {}) as KitParameters;
  const styles = [...(kit.styles ?? []), `${packageName}/styles.css`];

  const install = kit.install ?? { react: packageName, plain: packageName };
  const imports: Record<Flavour, string> = kit.imports ?? {
    react: `import { ${component} } from '${packageName}';`,
    plain: [
      `import { ${spec?.name} } from '${packageName}/core';`,
      `import { createRoot } from '${SCOPE}/view/dom';`,
      '',
      `import '${SCOPE}/theme/styles.css';`,
      ...styles.map((sheet) => `import '${sheet}';`),
    ].join('\n'),
  };

  // The page shows the examples a reader needs. A story tagged `test-only` is a state kept for
  // the tests (a behaviour, an edge case): it runs and is compared like any other, off the page.
  const shown = stories.filter(
    (story) => story.tags.includes('autodocs') && !story.tags.includes('test-only')
  );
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
      {kit.switches && <Controls />}

      <h2 id='installation'>Installation</h2>
      <Source code={`pnpm add ${install[flavour]}`} language='bash' />

      <h2 id='import'>Import</h2>
      <Source code={imports[flavour]} language='typescript' />
      {flavour === 'plain' && !spec?.mount && (
        <p>
          The component describes itself as plain data and{' '}
          <code>createRoot(element).render(…)</code> draws it. Draw again when something changes:
          the same elements are updated in place.
        </p>
      )}
      {flavour === 'plain' && spec?.mount && (
        <p>
          <code>{spec.name}(element, options)</code> draws the component into an element and keeps
          it up to date. It returns <code>update(options)</code> for new data or settings, and{' '}
          <code>destroy()</code>.
        </p>
      )}

      <h2 id='props'>Props</h2>
      {flavour === 'plain' && !spec?.mount && (
        <p>
          With no framework these are the options of <code>{spec?.name}</code>, with three more in
          place of native props: <code>onClick</code>, <code>class</code> and <code>attrs</code>.
        </p>
      )}
      {flavour === 'plain' && spec?.mount && (
        <p>
          With no framework these are the options of <code>{spec.name}</code>. Where React takes a
          node (a slot, a drawer), pass text, a description or a DOM element.
        </p>
      )}
      {kit.switches ? <ArgTypes exclude={kit.switches} /> : <Controls />}

      {examples.length > 0 && <h2 id='examples'>Examples</h2>}
      {examples.map(section)}

      {compositions.length > 0 && (
        <>
          <h2 id='used-together'>Used together</h2>
          {compositions.map(section)}
        </>
      )}

      {kit.guides && (
        <>
          <h2 id='guides'>Guides</h2>
          <ul>
            {Object.entries(kit.guides).map(([label, id]) => (
              <li key={id}>
                <a
                  href={`?path=/docs/${id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    context.channel.emit(NAVIGATE_URL, `?path=/docs/${id}`);
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};
