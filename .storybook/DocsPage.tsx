/** @jsxImportSource react */
// Storybook's docs pages are React in any Storybook, so this file says so: it is shared with the
// vanilla kit, whose own JSX is not React's.
/**
 * The page every component gets, in one fixed order: what it is, how to install it, how to import
 * it, its props, a few examples with their code, how it is used with other components, and where
 * to read more.
 *
 * Nothing on the page is written per component. It is built from the component's types and
 * comments, the stories, and the kit's conventions (a component in `packages/button` is installed
 * and imported as `@future-standard-ui/button`). The code under each example comes from
 * `snippets.ts`, through `docs.source` in the preview file.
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
import { useContext } from 'react';
import { NAVIGATE_URL } from 'storybook/internal/core-events';
import { componentName } from './snippets';

/** What the page needs to know about the component that the conventions do not already say. */
type KitParameters = {
  /**
   * The npm scope the kit's packages are published under. Set once for a whole Storybook; the
   * vanilla kit's is its own.
   */
  scope?: string;
  /** The import lines, when they are more than the component from its package. */
  imports?: string;
  /**
   * Controls on the first story that are not props (the table's feature switches change its
   * schema). The page shows the first story's controls under it, and leaves these out of Props.
   */
  switches?: string[];
  /**
   * For a page about an example and not one component with props of its own (the table's parts,
   * composed by hand): the example's code is shown under it, and there is no Props section.
   */
  example?: boolean;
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
  if (!first) return null;

  const folder = /packages\/([^/]+)\//.exec(String(first.parameters.fileName))?.[1] ?? '';
  const kit = (first.parameters.kit ?? {}) as KitParameters;
  const packageName = `${kit.scope ?? SCOPE}/${folder}`;
  const imports = kit.imports ?? `import { ${componentName(first)} } from '${packageName}';`;

  // A page under another component in the sidebar (`Components/Table/Cells`) is headed with
  // both names, "Table cells": "Cells" alone does not say what the page is about.
  const [, ...names] = first.title.split('/');
  const heading =
    names.length > 1 ? `${names.at(-2)} ${names.at(-1)?.toLowerCase()}` : names.at(-1);

  // The page shows the examples a reader needs. A story tagged `test-only` is a state kept for
  // the tests (a behaviour, a scripted scenario): it runs like any other, off the page.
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
      <Title>{heading}</Title>
      <Subtitle />
      <Description />

      {kit.example ? <Canvas of={first.moduleExport} sourceState='shown' /> : <Primary />}
      {kit.switches && <Controls />}

      <h2 id='installation'>Installation</h2>
      <Source code={`pnpm add ${packageName}`} language='bash' />

      <h2 id='import'>Import</h2>
      <Source code={imports} language='typescript' />

      {!kit.example && (
        <>
          <h2 id='props'>Props</h2>
          {kit.switches ? <ArgTypes exclude={kit.switches} /> : <Controls />}
        </>
      )}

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
