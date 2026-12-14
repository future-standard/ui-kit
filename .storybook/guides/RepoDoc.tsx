/**
 * A markdown document from the repository, shown as a page.
 *
 * The markdown file stays the one source: it reads the same on GitHub, to an agent, and here. A
 * page is a few lines of MDX in this folder that import the file and hand it to `RepoDoc`.
 */
import { Markdown } from '@storybook/addon-docs/blocks';

/** The documents that have a page here: path in the repository → the page's id. */
const PAGES: Record<string, string> = {
  'docs/components/table/README.md': 'guides-table--docs',
  'docs/components/table/schema.md': 'guides-table-schema--docs',
  'docs/components/table/dom-contract.md': 'guides-table-dom-contract--docs',
  'docs/components/table/cells.md': 'guides-table-cells--docs',
  'docs/components/table/schema-quickstart.md': 'guides-table-schema-quickstart--docs',
  'docs/playbooks/figma-table-workflow.md': 'guides-tables-in-figma--docs',
};

/** `./schema.md#options` as seen from `docs/components/table/README.md`, as a path in the repository. */
const fileOf = (from: string, link: string): string =>
  new URL(link, `file:///${from}`).pathname.slice(1);

export const RepoDoc = ({ path, children }: { path: string; children: string }) => {
  // A link to another document goes to that document's page when it has one. Otherwise the file
  // is not here to open, so the link becomes its path in the repository.
  const text = children.replace(
    /\[([^\]]+)\]\((\.{1,2}\/[^)\s]+)\)/g,
    (_link, label: string, target: string) => {
      const file = fileOf(path, target);
      return PAGES[file] ? `[${label}](?path=/docs/${PAGES[file]})` : `${label} (\`${file}\`)`;
    }
  );
  return (
    <>
      <Markdown>{text}</Markdown>
      <p className='kit-source'>
        This page is <code>{path}</code> in the repository. Edit it there.
      </p>
    </>
  );
};
