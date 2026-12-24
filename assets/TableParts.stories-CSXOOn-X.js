import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{K as t,k as n,n as r,q as i,r as a}from"./iframe-CCRWdJC-.js";import{d as o,f as s,i as c,l,m as u,o as d,p as f}from"./stories.shared-CKGs8-_B.js";var p,m;function h(){return(h=e((()=>{u(),o(),p=n(),m=e=>{let t=s(e),n=[...new Set(t.rows.map(e=>e.original.site))];return(0,p.jsx)(f.Root,{table:t,children:(0,p.jsx)(f.Scroll,{children:(0,p.jsxs)(f.Element,{children:[(0,p.jsx)(f.Head,{}),n.map(e=>{let n=t.rows.filter(t=>t.original.site===e),r={key:e,value:e,rows:n,isCollapsed:!1};return(0,p.jsxs)(f.Body,{children:[(0,p.jsx)(f.GroupRow,{group:r}),n.map(e=>(0,p.jsx)(f.Row,{row:e},e.key))]},e)})]})})})}})))()}var g;function _(){return(_=e((()=>{g=`import { type RowGroup, Table, type TableOptions, useTable } from '@future-standard-ui/table';

/**
 * A table composed from its parts, for a structure \`DataTable\` does not offer: one header, then
 * a body of its own for each site, under a row that names it.
 *
 * \`useTable\` holds the state and works out the rows. The parts draw them. A part given no
 * children draws its usual content, so only what differs from \`DataTable\` is written out.
 */
export const SiteSections = <TRow extends { site: string }>(options: TableOptions<TRow>) => {
  const table = useTable<TRow>(options);
  const sites = [...new Set(table.rows.map((row) => row.original.site))];

  return (
    <Table.Root table={table}>
      <Table.Scroll>
        <Table.Element>
          <Table.Head />
          {sites.map((site) => {
            const rows = table.rows.filter((row) => row.original.site === site);
            // The row that names a section is the part the grouping feature uses.
            const group: RowGroup<TRow> = { key: site, value: site, rows, isCollapsed: false };
            return (
              <Table.Body key={site}>
                <Table.GroupRow group={group} />
                {rows.map((row) => (
                  <Table.Row key={row.key} row={row} />
                ))}
              </Table.Body>
            );
          })}
        </Table.Element>
      </Table.Scroll>
    </Table.Root>
  );
};
`})))()}var v,y,b,x;function S(){return(S=e((()=>{t(),r(),h(),_(),d(),i(),{fn:v}=__STORYBOOK_MODULE_TEST__,y=a.meta({title:`Components/Table/Parts`,component:m,args:{onSortingChange:v()},parameters:{layout:`fullscreen`,report:l,kit:{imports:`import { Table, useTable } from '@future-standard-ui/table';`,example:!0,guides:{"Guide: composing your own structure, and what each part draws":`guides-table--docs`,"DOM contract: the parts and attributes to style against":`guides-table-dom-contract--docs`}},snippet:{code:g}}}),b=y.story({args:{schema:{rowKey:`id`,columns:[{id:`name`,header:`Device`,sortable:!0,emphasis:`high`},{id:`status`,header:`Status`},{id:`ingress`,header:`In`,align:`end`,sortable:!0},{id:`egress`,header:`Out`,align:`end`,sortable:!0}]},data:c,clientSorting:!0}}),x=[`Default`],b.input.parameters={...b.input.parameters,docs:{...b.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', sortable: true, emphasis: 'high' },
        { id: 'status', header: 'Status' },
        { id: 'ingress', header: 'In', align: 'end', sortable: true },
        { id: 'egress', header: 'Out', align: 'end', sortable: true },
      ],
    },
    data: devices,
    clientSorting: true,
  },
})`,...b.input.parameters?.docs?.source},description:{story:`One header, and a body for each site. Sorting still works: the header is the usual one.`,...b.input.parameters?.docs?.description}}}})))()}S();export{b as Default,x as __namedExportsOrder};