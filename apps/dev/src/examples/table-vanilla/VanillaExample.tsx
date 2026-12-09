import { DataTable, type TableSchema } from '@future-standard-ui/table';
import { createTableCells, createViewCells } from '@future-standard-ui/table-cells';
import { mountTable } from '@future-standard-ui/table-dom';
import { useEffect, useRef, useState } from 'react';
import { type Camera, cameras } from '../table/data';

const schema: TableSchema = {
  id: 'cameras-vanilla',
  rowKey: 'id',
  columns: [
    {
      id: 'name',
      header: 'Camera',
      sortable: true,
      emphasis: 'high',
      pin: 'start',
      width: '160px',
    },
    {
      id: 'status',
      header: 'Status',
      cell: {
        type: 'status',
        options: { tones: { online: 'success', degraded: 'warning', offline: 'danger' } },
      },
      sortable: true,
      width: '130px',
    },
    { id: 'route', header: 'Route', accessor: 'location.route', group: 'Location', width: '90px' },
    { id: 'office', header: 'Office', accessor: 'location.office', group: 'Location' },
    {
      id: 'clips',
      header: 'Clips',
      accessor: 'counts.clips',
      align: 'end',
      sortable: true,
      width: '90px',
    },
    {
      id: 'snapshots',
      header: 'Snapshots',
      accessor: 'counts.snapshots',
      align: 'end',
      visibleFrom: 'md',
      width: '110px',
    },
  ],
  features: { selection: 'multiple', expandable: true, zebra: true, density: 'compact' },
};

const data = cameras.slice(0, 8);

/**
 * The plain-DOM table uses the framework-free standard cells directly. The React table gets the
 * same cells through `createTableCells`, so the status column below is one implementation drawn
 * by two renderers.
 */
const domCells = createViewCells<Camera>();
const reactCells = createTableCells<Camera>();

/** Every contract attribute on every part, in document order, for both renderers. */
function contractSignature(root: Element): string[] {
  return [...root.querySelectorAll('[data-ui]')].map((node) => {
    const attrs = [...node.attributes]
      .filter(
        (a) =>
          a.name.startsWith('data-') ||
          a.name.startsWith('aria-') ||
          a.name === 'scope' ||
          a.name === 'colspan'
      )
      .map((a) => `${a.name}=${a.value}`)
      .sort();
    return `${node.tagName.toLowerCase()} ${attrs.join(' ')}`;
  });
}

/**
 * The same schema and data drawn twice: once by React (`DataTable`), once by the plain-DOM
 * renderer (`mountTable` from `@future-standard-ui/table-dom`), which involves no framework. Both
 * draw the descriptions the core produces. Interact with either, then compare what they emit.
 */
export function VanillaExample() {
  const vanillaHost = useRef<HTMLDivElement>(null);
  const reactHost = useRef<HTMLDivElement>(null);
  const [parity, setParity] = useState<{ ok: boolean; count: number; diff: string[] } | null>(null);

  useEffect(() => {
    if (!vanillaHost.current) return;
    const mounted = mountTable<Camera>(vanillaHost.current, {
      schema,
      data,
      clientSorting: true,
      cells: domCells,
      slots: { empty: 'No cameras.' },
      renderDrawer: (row) => `${row.original.name} · ${row.original.location.office}`,
    });
    return () => mounted.destroy();
  }, []);

  const compare = () => {
    const a = contractSignature(vanillaHost.current as Element);
    const b = contractSignature(reactHost.current as Element);
    const diff: string[] = [];
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i += 1) {
      if (a[i] !== b[i])
        diff.push(`#${i}\n  vanilla: ${a[i] ?? '(none)'}\n  react:   ${b[i] ?? '(none)'}`);
    }
    setParity({ ok: diff.length === 0 && a.length === b.length, count: a.length, diff });
  };

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <section>
        <h3 style={{ margin: '0 0 8px' }}>Plain DOM (table-dom, no React)</h3>
        <div ref={vanillaHost} />
      </section>
      <section>
        <h3 style={{ margin: '0 0 8px' }}>React (DataTable)</h3>
        <div ref={reactHost}>
          <DataTable<Camera>
            schema={schema}
            data={data}
            clientSorting
            cells={reactCells}
            slots={{ empty: 'No cameras.' }}
            renderDrawer={(row) => `${row.original.name} · ${row.original.location.office}`}
          />
        </div>
      </section>
      <section style={{ display: 'grid', gap: 8 }}>
        <button type='button' onClick={compare} style={{ justifySelf: 'start', font: 'inherit' }}>
          Compare DOM contracts
        </button>
        {parity && (
          <output style={{ fontFamily: 'var(--font-data)' }}>
            {parity.ok
              ? `✓ Identical: ${parity.count} contract parts emit the same attributes.`
              : `✗ ${parity.diff.length} differences:`}
            {!parity.ok && <pre style={{ fontSize: 12 }}>{parity.diff.join('\n')}</pre>}
          </output>
        )}
      </section>
    </div>
  );
}
