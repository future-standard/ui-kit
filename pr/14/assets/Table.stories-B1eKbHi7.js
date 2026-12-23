import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{a as t,i as n,n as r,r as i}from"./iframe-BpS-AQtM.js";import{C as a,S as o,b as s,c,i as l,l as u,n as d,o as ee,s as f,u as p,v as m,x as h,y as g}from"./stories.shared-D9Y_9Zq3.js";import{n as te,t as ne}from"./DataTable-DR30mfEH.js";var _,v,y,b,x,S,C,w,T,E,D,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{r(),n(),a(),g(),s(),te(),ee(),_=[`appearance`,`density`,`zebra`,`selection`,`expandable`,`grouping`,`stacked`],v={...o,stacked:!0},y=({appearance:e,density:t,zebra:n,selection:r,expandable:i,grouping:a,stacked:o,...s})=>{let c=Object.entries({appearance:e,density:t,zebra:n,selection:r,expandable:i,grouping:a?{by:`site`,collapsible:!0}:void 0,stacked:o}).filter(([e,t])=>t!==void 0&&t!==(v[e]??!1));if(c.length===0)return s;let{columns:l,...u}=s.schema,d={...u.features,...Object.fromEntries(c)};return{...s,schema:{...u,features:d,columns:l}}},b=e=>`Firmware ${e.original.meta.firmware}, last seen ${e.original.meta.seen??`never`}`,x=e=>e.original.status===`offline`?{tone:`danger`,state:`disabled`}:void 0,S=i.meta({title:`Components/Table`,component:ne,args:d(),argTypes:{appearance:{control:`inline-radio`,options:[`open`,`boxed`],description:"`schema.features.appearance`: on the page, or in a box of its own.",table:{category:`schema.features`}},density:{control:`inline-radio`,options:[`compact`,`normal`,`comfortable`],description:"`schema.features.density`: the height of a row.",table:{category:`schema.features`}},zebra:{control:`boolean`,description:"`schema.features.zebra`: every other row is tinted.",table:{category:`schema.features`}},selection:{control:`boolean`,description:"`schema.features.selection`: rows can be selected, with a checkbox on each.",table:{category:`schema.features`}},expandable:{control:`boolean`,description:"`schema.features.expandable`: a row opens a drawer (`renderDrawer`).",table:{category:`schema.features`}},grouping:{control:`boolean`,description:"`schema.features.grouping`: rows sit in sections, here by site.",table:{category:`schema.features`}},stacked:{control:`boolean`,description:"`schema.features.stacked`: on by default, so below a container width of 720px (`md`) each row becomes a card. Switch it off to keep rows at every width.",table:{category:`schema.features`}},status:{control:`inline-radio`,options:[`idle`,`loading`,`empty`,`error`]}},parameters:{layout:`fullscreen`,toProps:y,report:u,kit:{switches:_,guides:{"Guide: controlled state, composing your own structure, styling, accessibility":`guides-table--docs`,"Schema reference":`guides-table-schema--docs`,"DOM contract: the parts and attributes to style against":`guides-table-dom-contract--docs`}},snippet:{named:{devices:l,manyDevices:f,deviceDetails:b,rowHints:x}}}}),C=S.story({args:{schema:{rowKey:`id`,columns:[{id:`name`,header:`Device`,sortable:!0,emphasis:`high`},{id:`site`,header:`Site`},{id:`status`,header:`Status`},{id:`ingress`,header:`In`,align:`end`,sortable:!0},{id:`egress`,header:`Out`,align:`end`,sortable:!0},{id:`firmware`,header:`Firmware`,accessor:`meta.firmware`,emphasis:`low`}]},data:l,clientSorting:!0,renderDrawer:b,appearance:`open`,density:`normal`,zebra:!1,selection:!1,expandable:!1,grouping:!1,stacked:!0},parameters:{controls:{include:[..._,`status`]}}}),w=[{id:`name`,header:`Device`,pin:`start`,width:`180px`,sortable:!0,emphasis:`high`},{id:`site`,header:`Site`,group:`Location`,minWidth:`180px`},{id:`status`,header:`Status`,group:`Location`,minWidth:`160px`},{id:`ingress`,header:`In`,group:`Traffic`,align:`end`,sortable:!0,minWidth:`160px`},{id:`egress`,header:`Out`,group:`Traffic`,align:`end`,sortable:!0,minWidth:`160px`},{id:`seen`,header:`Last seen`,accessor:`meta.seen`,minWidth:`240px`},{id:`firmware`,header:`Firmware`,accessor:`meta.firmware`,emphasis:`low`,pin:`end`,width:`120px`}],T=S.story({name:`Pinned columns`,args:{schema:{rowKey:`id`,columns:w},data:l,clientSorting:!0}}),E=S.story({name:`Expandable rows`,args:{schema:{rowKey:`id`,features:{expandable:{when:{accessor:`status`,not:`offline`}}},columns:[{id:`name`,header:`Device`,emphasis:`high`},{id:`site`,header:`Site`},{id:`status`,header:`Status`},{id:`ingress`,header:`In`,align:`end`},{id:`egress`,header:`Out`,align:`end`}]},data:l,renderDrawer:b,getRowHints:x,initialState:{expanded:{d1:!0}}}}),D=S.story({name:`Active row`,args:{schema:{rowKey:`id`,features:{selection:!0},columns:[{id:`name`,header:`Device`,emphasis:`high`},{id:`site`,header:`Site`},{id:`status`,header:`Status`}]},data:l,activeRowKey:`d3`,initialState:{rowSelection:{d2:!0}}},parameters:{each:[{},{schema:{rowKey:`id`,features:{selection:!0,appearance:`boxed`},columns:[{id:`name`,header:`Device`,emphasis:`high`},{id:`site`,header:`Site`},{id:`status`,header:`Status`}]}}]}}),O=[{id:`name`,header:`Device`,emphasis:`high`},{id:`site`,header:`Site`},{id:`status`,header:`Status`},{id:`ingress`,header:`In`,align:`end`},{id:`egress`,header:`Out`,align:`end`}],k=S.story({name:`Sticky header`,args:{schema:{rowKey:`id`,features:{stickyHeader:!0},columns:w},data:f,stickyOffset:`48px`},parameters:{page:{topBar:`48px`},docs:{story:{inline:!1,height:`420px`}}}}),A=S.story({name:`Sticky group headers`,tags:[`!dev`],args:{schema:{rowKey:`id`,features:{stickyHeader:!0,grouping:{by:`site`,stickyGroupHeader:!0}},columns:O},data:f,stickyOffset:`48px`},parameters:{page:{topBar:`48px`},docs:{story:{inline:!1,height:`420px`}}}}),j=S.story({name:`Sticky header, in a table with a height`,tags:[`!dev`],args:{schema:{rowKey:`id`,features:{stickyHeader:!0},columns:O},data:l,maxHeight:`180px`}}),M=S.story({args:{schema:{rowKey:`id`,columns:[{id:`name`,header:`Device`,emphasis:`high`},{id:`site`,header:`Site`},{id:`status`,header:`Status`}]},slots:{loading:`Loading devices…`,empty:`No devices yet`,error:`Could not load devices`},data:[]},parameters:{each:[{data:[],status:`loading`},{data:[]},{data:[],status:`error`},{data:l,status:`loading`}]}}),N=S.story({args:{schema:{rowKey:`id`,features:{stacked:{below:`sm`}},columns:[{id:`name`,header:`Device`,emphasis:`high`},{id:`site`,header:`Site`},{id:`traffic`,header:`Traffic`,visibleUntil:`md`,cell:{type:`composite`,options:{separator:`/`,parts:[{accessor:`ingress`,label:`In`},{accessor:`egress`,label:`Out`}]}}},{id:`ingress`,header:`In`,align:`end`,visibleFrom:`md`},{id:`egress`,header:`Out`,align:`end`,visibleFrom:`md`}]},data:l},parameters:{widths:[360,600,840]}}),P={onSortingChange:async({update:e,delay:t},n)=>{e({state:{sorting:n},status:`loading`}),await t(600),e({data:h(l,n,(e,t)=>e[t]),status:`idle`})}},F={schema:{rowKey:`id`,columns:[{id:`name`,header:`Device`,sortable:!0,emphasis:`high`},{id:`site`,header:`Site`,sortable:!0},{id:`status`,header:`Status`},{id:`ingress`,header:`In`,align:`end`,sortable:!0},{id:`egress`,header:`Out`,align:`end`,sortable:!0}]},data:l,state:{sorting:[]},slots:{loading:`Loading devices…`}},I=S.story({name:`Sorted by a server`,args:F,parameters:{respond:P,snippet:{code:`const [sorting, setSorting] = useState<SortingState>([]);
// Your own request: it asks the server for the rows in this order.
const { data, isLoading } = useDevices({ sorting });

<DataTable
  schema={schema}
  data={data ?? []}
  status={isLoading ? 'loading' : 'idle'}
  state={{ sorting }}
  onSortingChange={setSorting}
  slots={{ loading: 'Loading devices…' }}
/>`}}}),L=S.story({name:`Customised by a product`,tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[{id:`name`,header:`Device`,emphasis:`high`},{id:`site`,header:`Site`},{id:`status`,header:`Status`}]},data:l,getRowHints:x},parameters:{each:[{},{className:`product-sites`}]}}),R=[{id:`name`,header:`Device`,sortable:!0,emphasis:`high`,width:`200px`},{id:`site`,header:`Site`,group:`Location`},{id:`status`,header:`Status`,group:`Location`},{id:`ingress`,header:`In`,align:`end`,sortable:!0,group:`Traffic`},{id:`egress`,header:`Out`,align:`end`,group:`Traffic`},{id:`firmware`,header:`Firmware`,accessor:`meta.firmware`,emphasis:`low`,visibleFrom:`md`}],z=[{id:`id`,header:`ID`,pin:`start`,width:`72px`},{id:`name`,header:`Device`,pin:`start`,width:`180px`,sortable:!0},{id:`site`,header:`Site`,minWidth:`160px`},{id:`ingress`,header:`In`,align:`end`,width:`120px`,maxWidth:`160px`},{id:`egress`,header:`Out`,align:`end`},{id:`status`,header:`Status`,pin:`end`,width:`120px`}],B=S.story({tags:[`test-only`],args:{schema:{id:`devices`,rowKey:`id`,features:{zebra:!0,density:`compact`,stickyHeader:!0},columns:[...R,{id:`seen`,header:`Seen`,accessor:`meta.seen`,cell:{type:`not-registered`}}]},data:l,clientSorting:!0,maxHeight:`320px`},parameters:{covers:`Header groups, alignment, emphasis, widths, breakpoint visibility, zebra, density, sticky header, an unknown cell type falling back to text, and uncontrolled client sorting`},play:t([{click:c(m.sortButton),nth:0,label:`sort by device, ascending`},{click:c(m.sortButton),nth:0,label:`sort by device, descending`},{click:c(m.sortButton),nth:1,label:`sort by ingress, empties last`}])}),V=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,features:{selection:!0,expandable:{when:{accessor:`status`,not:`offline`}}},columns:R.slice(0,3)},data:l,labels:{selectAll:`Select every device`,selectRow:e=>`Select ${e.original.name}`,expandRow:`Show details`,collapseRow:`Hide details`,expandColumn:`Details`},getRowHints:x,renderDrawer:e=>`Firmware ${e.original.meta.firmware}`},parameters:{covers:`Multiple selection with select-all and indeterminate, expandable rows with drawer content, a row that cannot expand (its toggle is disabled), row hints, translated labels`},play:t([{click:c(m.selectRow),nth:1,label:`select the second row`},{click:c(m.selectAll),label:`select all`},{click:c(m.selectAll),label:`clear the selection`},{click:c(m.expandToggle),nth:0,label:`expand the first row`},{click:c(m.expandToggle),nth:0,label:`collapse the first row`},{click:c(m.expandToggle),nth:2,label:`click the toggle of the offline row, which cannot expand: nothing happens`}])}),H=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,features:{selection:!0,grouping:{by:`site`,collapsible:!0,stickyGroupHeader:!0},stickyHeader:!0},columns:R.slice(0,4)},data:l,renderGroupHeader:e=>`Site: ${String(e.value)}`,maxHeight:`320px`},parameters:{covers:`Rows grouped by a column, collapsible groups, a custom group header, selection inside groups`},play:t([{click:`${c(m.groupRow)} button`,nth:0,label:`collapse the first group`},{click:`${c(m.groupRow)} button`,nth:0,label:`expand it again`}])}),U=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,features:{grouping:{by:`site`}},columns:R.slice(0,2)},data:l},parameters:{covers:`Groups that cannot collapse, with the default group header`}}),W=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,features:{selection:!0,expandable:!0,stickyHeader:!0},columns:z},data:p,initialState:{columnVisibility:{egress:!1}},maxHeight:`240px`},parameters:{covers:`Pinned start and end columns with schema-derived offsets behind two utility columns, a column hidden through state, in the contained layout. Expandable with no drawer content given: every toggle is disabled and no row is announced as expandable`}}),G=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,features:{appearance:`boxed`,selection:!0},columns:R.slice(0,2)},data:p},parameters:{covers:`The boxed appearance: the only difference from the default open table is one attribute on the root`}}),K=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,features:{selection:!0,stickyHeader:!0},columns:z},data:p,stickyOffset:`56px`},parameters:{covers:`A sticky header in a table as tall as its rows: the page layout, the offset on the root, and pinned columns kept`}}),q=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,columns:R.slice(0,2)},data:[],status:`loading`,slots:{loading:`Loading devices`,empty:`No devices yet`,error:`Could not load devices`}},parameters:{covers:`Loading, empty and error states as a row and as an overlay, and their slots`},play:t([{update:{status:`idle`},label:`loaded with no rows: empty state`},{update:{data:p},label:`rows arrive`},{update:{status:`loading`},label:`refetch while rows are shown: overlay`},{update:{status:`error`},label:`refetch fails: error replaces rows`},{update:{status:`idle`},label:`recovered`}])}),J=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,features:{stacked:{below:`sm`},selection:!0,expandable:!0},columns:[{id:`name`,header:`Device`,emphasis:`high`},{id:`traffic`,header:`Traffic`,visibleUntil:`lg`,cell:{type:`composite`,options:{separator:`/`,parts:[{accessor:`ingress`,label:`In`,unit:`veh`},{accessor:`egress`,label:`Out`,unit:`veh`}]}}},{id:`ingress`,header:`In`,align:`end`,visibleFrom:`lg`},{id:`egress`,header:`Out`,align:`end`,visibleFrom:`lg`}]},data:l.slice(0,3),renderDrawer:e=>`Last seen ${e.original.meta.seen??`never`}`},parameters:{covers:`The stacked card layout switch, a composite column shown until a breakpoint, and the columns it replaces`}}),Y=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,columns:R.slice(0,2)},data:l,state:{sorting:[]}},parameters:{covers:`Controlled sorting: the table reports the change and does not reorder or restyle until the screen passes new state`},play:t([{click:c(m.sortButton),label:`click sort: reported, nothing changes`},{update:{state:{sorting:[{id:`name`,desc:!1}]}},label:`the screen applies the sort state (data order is the screen’s job)`}])}),X=S.story({tags:[`test-only`],args:F,parameters:{respond:P,covers:`Sorting by a server, with the screen and the server played by the story: a click is reported, the header and the loading overlay change at once, and the rows change only when the answer arrives`},play:t([{click:c(m.sortButton),nth:0,label:`sort by device: reported, loading`},{wait:`response`,label:`the answer arrives: rows in order`},{click:c(m.sortButton),nth:0,label:`sort by device again: descending`},{wait:`response`,label:`the answer arrives: rows reversed`},{click:c(m.sortButton),nth:2,label:`sort by ingress`},{wait:`response`,label:`the answer arrives: empties last`}])}),Z=S.story({tags:[`test-only`],args:{schema:{rowKey:`id`,columns:[{id:`name`,header:`Device`},{id:`status`,header:`Status`,cell:{type:`shout`}}]},data:p,cells:{shout:({value:e})=>String(e).toUpperCase()}},parameters:{covers:`Project-registered cell types looked up by name alongside the built-in text cell`}}),Q=[`Default`,`PinnedColumns`,`ExpandableRows`,`ActiveRow`,`StickyHeader`,`StickyGroupHeaders`,`StickyHeaderInside`,`States`,`Responsive`,`ServerSorting`,`Customised`,`Sorting`,`SelectionExpansion`,`Grouping`,`GroupingStatic`,`PinnedContained`,`AppearanceBoxed`,`StickyOffset`,`StatusStates`,`StackedComposite`,`ControlledSorting`,`ServerSortingSteps`,`CustomCells`],C.input.parameters={...C.input.parameters,docs:{...C.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', sortable: true, emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
        { id: 'ingress', header: 'In', align: 'end', sortable: true },
        { id: 'egress', header: 'Out', align: 'end', sortable: true },
        { id: 'firmware', header: 'Firmware', accessor: 'meta.firmware', emphasis: 'low' },
      ],
    },
    data: devices,
    clientSorting: true,
    renderDrawer: deviceDetails,
    appearance: 'open',
    density: 'normal',
    zebra: false,
    selection: false,
    expandable: false,
    grouping: false,
    stacked: true,
  },
  // The controls are the switches, and the prop that changes what the whole table shows.
  parameters: { controls: { include: [...SWITCHES, 'status'] } },
})`,...C.input.parameters?.docs?.source},description:{story:`A schema and the rows are enough for a table. The schema is plain JSON: it names the columns and
switches features on. Use the controls to switch one on and see what it adds to the schema.`,...C.input.parameters?.docs?.description}}},T.input.parameters={...T.input.parameters,docs:{...T.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Pinned columns',
  args: {
    schema: { rowKey: 'id', columns: wideColumns },
    data: devices,
    clientSorting: true,
  },
})`,...T.input.parameters?.docs?.source},description:{story:`A column with \`pin\` stays put at the start or the end while the others scroll sideways. Here
the device stays at the start and the firmware at the end.

The same schema shows the other things a column says about itself: the group its header sits
under (\`group\`), its alignment, emphasis and width, and that it sorts.`,...T.input.parameters?.docs?.description}}},E.input.parameters={...E.input.parameters,docs:{...E.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Expandable rows',
  args: {
    schema: {
      rowKey: 'id',
      features: { expandable: { when: { accessor: 'status', not: 'offline' } } },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
        { id: 'ingress', header: 'In', align: 'end' },
        { id: 'egress', header: 'Out', align: 'end' },
      ],
    },
    data: devices,
    renderDrawer: deviceDetails,
    getRowHints: rowHints,
    // The first row starts open, so the drawer is seen without a click.
    initialState: { expanded: { d1: true } },
  },
})`,...E.input.parameters?.docs?.source},description:{story:"With `expandable` on, each row has a toggle that opens a drawer under it. What the drawer\nshows is yours (`renderDrawer`): text here, any content in a screen. A table given no\n`renderDrawer` has nothing to open, so its toggles are disabled.\n\n`expandable.when` says which rows can open. The offline device cannot: it keeps its toggle, so\nthe column stays aligned, but the toggle is disabled. That row also carries a hint\n(`getRowHints`), which tones and disables the whole row without styling its cells.",...E.input.parameters?.docs?.description}}},D.input.parameters={...D.input.parameters,docs:{...D.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Active row',
  args: {
    schema: {
      rowKey: 'id',
      features: { selection: true },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
      ],
    },
    data: devices,
    activeRowKey: 'd3',
    initialState: { rowSelection: { d2: true } },
  },
  parameters: {
    each: [
      {},
      {
        schema: {
          rowKey: 'id',
          features: { selection: true, appearance: 'boxed' },
          columns: [
            { id: 'name', header: 'Device', emphasis: 'high' },
            { id: 'site', header: 'Site' },
            { id: 'status', header: 'Status' },
          ],
        },
      },
    ] satisfies Each<Props>,
  },
})`,...D.input.parameters?.docs?.source},description:{story:`The row open elsewhere on the screen, in a side panel or a quick view, is the active row
(\`activeRowKey\`): highlighted, and announced as the current one. The screen holds it, setting
it when its panel opens and clearing it when it closes. It is not selection: here Concourse B
is ticked (an accent tint) and Loading dock is open (grey), in the open appearance and the boxed
one.`,...D.input.parameters?.docs?.description}}},k.input.parameters={...k.input.parameters,docs:{...k.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Sticky header',
  args: {
    schema: { rowKey: 'id', features: { stickyHeader: true }, columns: wideColumns },
    data: manyDevices,
    stickyOffset: '48px',
  },
  parameters: {
    // The story's page has a bar fixed across its top, for the header to stick under.
    page: { topBar: '48px' },
    // On the Docs page the example gets a window of its own to scroll in.
    docs: { story: { inline: false, height: '420px' } },
  },
})`,...k.input.parameters?.docs?.source},description:{story:`With \`stickyHeader\`, the header stays at the top of the screen once the page has scrolled the
table that far, and leaves with the table's last row. The table still scrolls sideways in its
own box, and its pinned columns stay put: scroll the example both ways.

\`stickyOffset\` is how far below the top of the screen the header rests: the height of a bar
fixed across the top of the product, 48px here. For every table in a product, set the
theme's \`--table-sticky-offset\` once instead.`,...k.input.parameters?.docs?.description}}},A.input.parameters={...A.input.parameters,docs:{...A.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Sticky group headers',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      features: {
        stickyHeader: true,
        grouping: { by: 'site', stickyGroupHeader: true },
      },
      columns: stickyColumns,
    },
    data: manyDevices,
    stickyOffset: '48px',
  },
  parameters: {
    page: { topBar: '48px' },
    docs: { story: { inline: false, height: '420px' } },
  },
})`,...A.input.parameters?.docs?.source},description:{story:`\`grouping.stickyGroupHeader\` keeps each group's header in view as well. It rests under the
column header when that is sticky, and at the offset when it is not.

A table whose group headers stick to the screen does not scroll sideways by itself, and
pinned columns in it are plain columns. Give it a height (\`maxHeight\`) if it needs both.`,...A.input.parameters?.docs?.description}}},j.input.parameters={...j.input.parameters,docs:{...j.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Sticky header, in a table with a height',
  tags: ['!dev'],
  args: {
    schema: { rowKey: 'id', features: { stickyHeader: true }, columns: stickyColumns },
    data: devices,
    maxHeight: '180px',
  },
})`,...j.input.parameters?.docs?.source},description:{story:"Give the table a height (`maxHeight`) and it scrolls inside itself: the header stays at the\ntop of the table, not of the screen.",...j.input.parameters?.docs?.description}}},M.input.parameters={...M.input.parameters,docs:{...M.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
      ],
    },
    slots: {
      loading: 'Loading devices…',
      empty: 'No devices yet',
      error: 'Could not load devices',
    },
    data: [],
  },
  parameters: {
    each: [
      { data: [], status: 'loading' },
      { data: [] },
      { data: [], status: 'error' },
      { data: devices, status: 'loading' },
    ] satisfies Each<Props>,
  },
})`,...M.input.parameters?.docs?.source},description:{story:"Loading, no rows, and an error, each with your own content in `slots`. With no rows the state\ntakes the rows' place; while rows are shown, loading is laid over them.",...M.input.parameters?.docs?.description}}},N.input.parameters={...N.input.parameters,docs:{...N.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    schema: {
      rowKey: 'id',
      features: { stacked: { below: 'sm' } },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        {
          id: 'traffic',
          header: 'Traffic',
          visibleUntil: 'md',
          cell: {
            type: 'composite',
            options: {
              separator: '/',
              parts: [
                { accessor: 'ingress', label: 'In' },
                { accessor: 'egress', label: 'Out' },
              ],
            },
          },
        },
        { id: 'ingress', header: 'In', align: 'end', visibleFrom: 'md' },
        { id: 'egress', header: 'Out', align: 'end', visibleFrom: 'md' },
      ],
    },
    data: devices,
  },
  // A box to drag, with a button for a width in each range: narrower than \`sm\` (480px), between
  // \`sm\` and \`md\` (720px), and wider than \`md\`.
  parameters: { widths: [360, 600, 840] },
})`,...N.input.parameters?.docs?.source},description:{story:"The table answers to the width of what it is in, not of the window. A column can be shown from\na breakpoint up (`visibleFrom`) or only below one (`visibleUntil`): here In and Out are one\ncombined column until there is room for two. Below `stacked.below` each row becomes a card.\n\nDrag the edge of the box to change its width, or press a button above it to jump to a width in\neach range.",...N.input.parameters?.docs?.description}}},I.input.parameters={...I.input.parameters,docs:{...I.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Sorted by a server',
  args: serverSorted,
  parameters: {
    respond: sortOnServer,
    // What the screen writes. The request is the screen's own (\`useDevices\` stands for it).
    snippet: {
      code: \`const [sorting, setSorting] = useState<SortingState>([]);
// Your own request: it asks the server for the rows in this order.
const { data, isLoading } = useDevices({ sorting });

<DataTable
  schema={schema}
  data={data ?? []}
  status={isLoading ? 'loading' : 'idle'}
  state={{ sorting }}
  onSortingChange={setSorting}
  slots={{ loading: 'Loading devices…' }}
/>\`,
    },
  },
})`,...I.input.parameters?.docs?.source},description:{story:`When a server sorts the rows, the screen holds the sort: pass it in \`state\` and the table
stops sorting for itself. A click on a header is only reported (\`onSortingChange\`). The screen
asks the server for the rows in that order, shows the table as loading meanwhile, and passes
the new rows when they arrive.

The table never talks to a server, so none is needed to show this. In this example Storybook
plays the screen and the server: click a header and the rows come back sorted after a moment.`,...I.input.parameters?.docs?.description}}},L.input.parameters={...L.input.parameters,docs:{...L.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Customised by a product',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        { id: 'site', header: 'Site' },
        { id: 'status', header: 'Status' },
      ],
    },
    data: devices,
    getRowHints: rowHints,
  },
  parameters: {
    each: [{}, { className: 'product-sites' }] satisfies Each<Props>,
  },
})`,...L.input.parameters?.docs?.source},description:{story:`A product changes one table by setting the table's own values (\`--_<thing>\`) in a layer of its
own, declared after the kit's. Here the product's stylesheet gives a table shorter rows and a
green header and hover, whatever its density and appearance, and its own colour for the rows
the screen marks as a problem (\`getRowHints\` gives the offline device the \`danger\` tone):

\`\`\`css
@layer component, overrides;

@layer overrides {
  [data-ui="table"].product-sites {
    --_row-height: 40px;
    --_header-background: var(--green-a3);
    --_row-hover-background: var(--green-a2);
  }

  [data-ui="table"].product-sites [data-ui="table-row"][data-tone="danger"] {
    --_row-background: var(--orange-a3);
  }
}
\`\`\`

\`data-ui="table"\` and the names of the table's parts (\`table-row\`, \`table-header-cell\` and the
rest, in the DOM contract) are for styling and do not change between versions. To change every
table, set the theme's tokens instead (\`--table-normal-row-height\`,
\`--table-open-header-background\`).`,...L.input.parameters?.docs?.description}}},B.input.parameters={...B.input.parameters,docs:{...B.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      id: 'devices',
      rowKey: 'id',
      features: { zebra: true, density: 'compact', stickyHeader: true },
      columns: [
        ...deviceColumns,
        { id: 'seen', header: 'Seen', accessor: 'meta.seen', cell: { type: 'not-registered' } },
      ],
    },
    data: devices,
    clientSorting: true,
    maxHeight: '320px',
  },
  parameters: {
    covers:
      'Header groups, alignment, emphasis, widths, breakpoint visibility, zebra, density, sticky header, an unknown cell type falling back to text, and uncontrolled client sorting',
  },
  play: steps([
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device, ascending' },
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device, descending' },
    { click: part(PARTS.sortButton), nth: 1, label: 'sort by ingress, empties last' },
  ]),
})`,...B.input.parameters?.docs?.source}}},V.input.parameters={...V.input.parameters,docs:{...V.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: {
        selection: true,
        expandable: { when: { accessor: 'status', not: 'offline' } },
      },
      columns: deviceColumns.slice(0, 3),
    },
    data: devices,
    labels: {
      selectAll: 'Select every device',
      selectRow: (row) => \`Select \${(row.original as Device).name}\`,
      expandRow: 'Show details',
      collapseRow: 'Hide details',
      expandColumn: 'Details',
    },
    getRowHints: rowHints,
    renderDrawer: (row: Row<Device>) => \`Firmware \${row.original.meta.firmware}\`,
  },
  parameters: {
    covers:
      'Multiple selection with select-all and indeterminate, expandable rows with drawer content, a row that cannot expand (its toggle is disabled), row hints, translated labels',
  },
  play: steps([
    { click: part(PARTS.selectRow), nth: 1, label: 'select the second row' },
    { click: part(PARTS.selectAll), label: 'select all' },
    { click: part(PARTS.selectAll), label: 'clear the selection' },
    { click: part(PARTS.expandToggle), nth: 0, label: 'expand the first row' },
    { click: part(PARTS.expandToggle), nth: 0, label: 'collapse the first row' },
    {
      click: part(PARTS.expandToggle),
      nth: 2,
      label: 'click the toggle of the offline row, which cannot expand: nothing happens',
    },
  ]),
})`,...V.input.parameters?.docs?.source}}},H.input.parameters={...H.input.parameters,docs:{...H.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: {
        selection: true,
        grouping: { by: 'site', collapsible: true, stickyGroupHeader: true },
        stickyHeader: true,
      },
      columns: deviceColumns.slice(0, 4),
    },
    data: devices,
    renderGroupHeader: (group: RowGroup<Device>) => \`Site: \${String(group.value)}\`,
    // A height of its own, so the sticky header and group headers stick inside the table.
    maxHeight: '320px',
  },
  parameters: {
    covers:
      'Rows grouped by a column, collapsible groups, a custom group header, selection inside groups',
  },
  play: steps([
    { click: \`\${part(PARTS.groupRow)} button\`, nth: 0, label: 'collapse the first group' },
    { click: \`\${part(PARTS.groupRow)} button\`, nth: 0, label: 'expand it again' },
  ]),
})`,...H.input.parameters?.docs?.source}}},U.input.parameters={...U.input.parameters,docs:{...U.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { grouping: { by: 'site' } },
      columns: deviceColumns.slice(0, 2),
    },
    data: devices,
  },
  parameters: { covers: 'Groups that cannot collapse, with the default group header' },
})`,...U.input.parameters?.docs?.source}}},W.input.parameters={...W.input.parameters,docs:{...W.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { selection: true, expandable: true, stickyHeader: true },
      columns: pinnedColumns,
    },
    data: twoDevices,
    initialState: { columnVisibility: { egress: false } },
    maxHeight: '240px',
  },
  parameters: {
    covers:
      'Pinned start and end columns with schema-derived offsets behind two utility columns, a column hidden through state, in the contained layout. Expandable with no drawer content given: every toggle is disabled and no row is announced as expandable',
  },
})`,...W.input.parameters?.docs?.source}}},G.input.parameters={...G.input.parameters,docs:{...G.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { appearance: 'boxed', selection: true },
      columns: deviceColumns.slice(0, 2),
    },
    data: twoDevices,
  },
  parameters: {
    covers:
      'The boxed appearance: the only difference from the default open table is one attribute on the root',
  },
})`,...G.input.parameters?.docs?.source}}},K.input.parameters={...K.input.parameters,docs:{...K.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { selection: true, stickyHeader: true },
      columns: pinnedColumns,
    },
    data: twoDevices,
    stickyOffset: '56px',
  },
  parameters: {
    covers:
      'A sticky header in a table as tall as its rows: the page layout, the offset on the root, and pinned columns kept',
  },
})`,...K.input.parameters?.docs?.source}}},q.input.parameters={...q.input.parameters,docs:{...q.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: { rowKey: 'id', columns: deviceColumns.slice(0, 2) },
    data: [],
    status: 'loading',
    slots: { loading: 'Loading devices', empty: 'No devices yet', error: 'Could not load devices' },
  },
  parameters: {
    covers: 'Loading, empty and error states as a row and as an overlay, and their slots',
  },
  play: steps([
    { update: { status: 'idle' }, label: 'loaded with no rows: empty state' },
    { update: { data: twoDevices }, label: 'rows arrive' },
    { update: { status: 'loading' }, label: 'refetch while rows are shown: overlay' },
    { update: { status: 'error' }, label: 'refetch fails: error replaces rows' },
    { update: { status: 'idle' }, label: 'recovered' },
  ]),
})`,...q.input.parameters?.docs?.source}}},J.input.parameters={...J.input.parameters,docs:{...J.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      features: { stacked: { below: 'sm' }, selection: true, expandable: true },
      columns: [
        { id: 'name', header: 'Device', emphasis: 'high' },
        {
          id: 'traffic',
          header: 'Traffic',
          visibleUntil: 'lg',
          cell: {
            type: 'composite',
            options: {
              separator: '/',
              parts: [
                { accessor: 'ingress', label: 'In', unit: 'veh' },
                { accessor: 'egress', label: 'Out', unit: 'veh' },
              ],
            },
          },
        },
        { id: 'ingress', header: 'In', align: 'end', visibleFrom: 'lg' },
        { id: 'egress', header: 'Out', align: 'end', visibleFrom: 'lg' },
      ],
    },
    data: devices.slice(0, 3),
    renderDrawer: (row: Row<Device>) => \`Last seen \${row.original.meta.seen ?? 'never'}\`,
  },
  parameters: {
    covers:
      'The stacked card layout switch, a composite column shown until a breakpoint, and the columns it replaces',
  },
})`,...J.input.parameters?.docs?.source}}},Y.input.parameters={...Y.input.parameters,docs:{...Y.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: { rowKey: 'id', columns: deviceColumns.slice(0, 2) },
    data: devices,
    state: { sorting: [] },
  },
  parameters: {
    covers:
      'Controlled sorting: the table reports the change and does not reorder or restyle until the screen passes new state',
  },
  play: steps([
    { click: part(PARTS.sortButton), label: 'click sort: reported, nothing changes' },
    {
      update: { state: { sorting: [{ id: 'name', desc: false }] } },
      label: 'the screen applies the sort state (data order is the screen’s job)',
    },
  ]),
})`,...Y.input.parameters?.docs?.source}}},X.input.parameters={...X.input.parameters,docs:{...X.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: serverSorted,
  parameters: {
    respond: sortOnServer,
    covers:
      'Sorting by a server, with the screen and the server played by the story: a click is reported, the header and the loading overlay change at once, and the rows change only when the answer arrives',
  },
  play: steps([
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device: reported, loading' },
    { wait: 'response', label: 'the answer arrives: rows in order' },
    { click: part(PARTS.sortButton), nth: 0, label: 'sort by device again: descending' },
    { wait: 'response', label: 'the answer arrives: rows reversed' },
    { click: part(PARTS.sortButton), nth: 2, label: 'sort by ingress' },
    { wait: 'response', label: 'the answer arrives: empties last' },
  ]),
})`,...X.input.parameters?.docs?.source}}},Z.input.parameters={...Z.input.parameters,docs:{...Z.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Device' },
        { id: 'status', header: 'Status', cell: { type: 'shout' } },
      ],
    },
    data: twoDevices,
    cells: { shout: ({ value }) => String(value).toUpperCase() },
  },
  parameters: {
    covers: 'Project-registered cell types looked up by name alongside the built-in text cell',
  },
})`,...Z.input.parameters?.docs?.source}}}})))()}$();export{D as ActiveRow,G as AppearanceBoxed,Y as ControlledSorting,Z as CustomCells,L as Customised,C as Default,E as ExpandableRows,H as Grouping,U as GroupingStatic,T as PinnedColumns,W as PinnedContained,N as Responsive,V as SelectionExpansion,I as ServerSorting,X as ServerSortingSteps,B as Sorting,J as StackedComposite,M as States,q as StatusStates,A as StickyGroupHeaders,k as StickyHeader,j as StickyHeaderInside,K as StickyOffset,Q as __namedExportsOrder};