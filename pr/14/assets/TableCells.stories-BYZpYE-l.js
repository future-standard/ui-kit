import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{G as t,a as n,i as r,k as i,n as a,r as o}from"./iframe-BpS-AQtM.js";import{D as s,E as c,T as l,_ as u,a as ee,g as te,h as ne,l as re,n as ie,o as ae,r as oe,t as se,w as d}from"./stories.shared-D9Y_9Zq3.js";import{n as ce,t as le}from"./DataTable-DR30mfEH.js";var f,p,m,ue,de,fe,h,g,pe,me,he,ge,_e,ve,ye;function _(){return(_=e((()=>{f=e=>e==null||e===``,p=(e,t={})=>{if(f(e))return;let n=typeof e==`number`?e:Number(e);if(Number.isNaN(n))return String(e);let r={...t.intl};return t.digits!==void 0&&(r.minimumFractionDigits=t.digits,r.maximumFractionDigits=t.digits),new Intl.NumberFormat(t.locale,r).format(n)},m=[`B`,`KB`,`MB`,`GB`,`TB`],ue=(e,{locale:t,digits:n=1}={})=>{if(f(e))return;let r=Number(e);if(Number.isNaN(r))return String(e);let i=0;for(;r>=1e3&&i<m.length-1;)r/=1e3,i+=1;return`${new Intl.NumberFormat(t,{minimumFractionDigits:i===0?0:n,maximumFractionDigits:i===0?0:n}).format(r)} ${m[i]}`},de=e=>{if(f(e))return;let t=Math.max(0,Math.round(Number(e)));if(Number.isNaN(t))return String(e);let n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=String(r).padStart(2,`0`),o=String(i).padStart(2,`0`);return n>0?`${n}:${a}:${o}`:`${a}:${o}`},fe=e=>{if(f(e))return;let t=e instanceof Date?e:new Date(e);return Number.isNaN(t.getTime())?void 0:t},h=(e,t={})=>new Intl.DateTimeFormat(t.locale,{hour:`2-digit`,minute:`2-digit`,timeZone:t.timeZone,...t.time}).format(e),g=(e,t={})=>new Intl.DateTimeFormat(t.locale,{year:`numeric`,month:`numeric`,day:`numeric`,timeZone:t.timeZone,...t.date}).format(e),pe=[[`year`,31536e3],[`month`,2592e3],[`week`,604800],[`day`,86400],[`hour`,3600],[`minute`,60]],me=(e,{locale:t,now:n=Date.now()}={})=>{let r=Math.round((e.getTime()-n)/1e3),i=new Intl.RelativeTimeFormat(t,{numeric:`auto`});for(let[e,t]of pe)if(Math.abs(r)>=t)return i.format(Math.trunc(r/t),e);return i.format(r,`second`)},he=(e,t)=>e.replace(/\{([^}]+)\}/g,(e,n)=>{let r=t(n.trim());return f(r)?``:encodeURIComponent(String(r))}),ge=e=>{let t=e=>Number.isFinite(e)&&e>0?e:void 0;if(typeof e==`number`)return t(e);if(typeof e!=`string`)return;let n=/^\s*(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)\s*$/.exec(e);if(n){let e=t(Number(n[1])),r=t(Number(n[2]));return e&&r?e/r:void 0}return t(Number(e))},_e=64,ve=16/9,ye=e=>{let t=typeof e.width==`number`?e.width:_e,n=ge(e.aspectRatio)??ve;return{width:t,height:typeof e.height==`number`?e.height:Math.round(t/n)}}})))()}var be,xe,Se,Ce,we,Te,Ee,De,Oe,ke,Ae,v,y,b,x,S,C,je,w;function T(){return(T=e((()=>{be=`_placeholder_19xa0_7`,xe=`_unit_19xa0_11`,Se=`_stack_19xa0_20`,Ce=`_status_19xa0_62`,we=`_statusDot_19xa0_96`,Te=`_statusLabel_19xa0_111`,Ee=`_thumbnail_19xa0_129`,De=`_thumbnailPlaceholder_19xa0_130`,Oe=`_link_19xa0_159`,ke=`_actions_19xa0_181`,Ae=`_action_19xa0_181`,v=`_actionIcon_19xa0_227`,y=`_progress_19xa0_317`,b=`_progressTrack_19xa0_340`,x=`_progressFill_19xa0_348`,S=`_progressValue_19xa0_357`,C=`_truncate_19xa0_366`,je=`_icon_19xa0_376`,w={placeholder:be,unit:xe,stack:Se,status:Ce,statusDot:we,statusLabel:Te,thumbnail:Ee,thumbnailPlaceholder:De,link:Oe,actions:ke,action:Ae,actionIcon:v,switch:`_switch_19xa0_240`,progress:y,progressTrack:b,progressFill:x,progressValue:S,truncate:C,icon:je}})))()}var E,Me;function Ne(){return(Ne=e((()=>{T(),l(),E=i(),Me=e=>({row:t,options:n,emit:r})=>{let i=Array.isArray(n.actions)?n.actions:[];return(0,E.jsx)(`span`,{className:w.actions,"data-ui":`cell-actions`,children:i.filter(e=>d(e.visibleWhen,t.original)).map(n=>{let i=e.icon(n.icon);return(0,E.jsxs)(`button`,{type:`button`,"data-ui":`cell-action`,className:w.action,"data-action":n.id,"data-design":n.design,"aria-label":n.iconOnly?n.label:void 0,title:n.iconOnly?n.label:void 0,disabled:!d(n.enabledWhen,t.original),onClick:()=>r(n.id),children:[i!==null&&(0,E.jsx)(`span`,{"data-ui":`cell-action-icon`,className:w.actionIcon,children:i}),!n.iconOnly&&n.label]},n.id)})})}})))()}var Pe,Fe,D,O,Ie;function k(){return(k=e((()=>{T(),Pe=i(),Fe=(e={})=>{let{locale:t,timeZone:n,icons:r={},now:i=()=>Date.now()}=e,a=e.placeholder??`—`;return{locale:t,timeZone:n,now:i,placeholder:a,empty:(0,Pe.jsx)(`span`,{"data-ui":`cell-placeholder`,className:w.placeholder,children:a}),icon:e=>typeof e==`string`&&r[e]!==void 0?r[e]:null}},D=e=>typeof e==`string`?e:void 0,O=e=>typeof e==`number`?e:void 0,Ie=e=>typeof e==`boolean`?e:void 0})))()}var Le;function Re(){return(Re=e((()=>{k(),Le=e=>({value:t,options:n})=>t?D(n.yes)??`Yes`:D(n.no)??e.empty})))()}var A,ze;function Be(){return(Be=e((()=>{T(),_(),A=i(),ze=e=>({value:t,options:n})=>{if(f(t))return e.empty;let r=String(t),i=n.icons??{},a=n.labels??{};return(0,A.jsx)(`span`,{className:w.icon,"data-ui":`cell-icon`,"data-icon":r,title:a[r]??r,children:e.icon(i[r]??r)??(0,A.jsx)(`span`,{"data-ui":`cell-placeholder`,className:w.placeholder,children:r})})}})))()}var j,Ve;function M(){return(M=e((()=>{T(),_(),c(),k(),j=i(),Ve=e=>({value:t,row:n,column:r,options:i,emit:a})=>{if(f(t))return e.empty;let o=String(t),c=D(i.href),l=c?he(c,e=>s(n.original,e)):void 0;return l?(0,j.jsx)(`a`,{className:w.link,"data-ui":`cell-link`,href:l,target:D(i.target),children:o}):(0,j.jsx)(`button`,{type:`button`,className:w.link,"data-ui":`cell-link`,onClick:()=>a(D(i.action)??`navigate:${r.id}`),children:o})}})))()}var N,He;function Ue(){return(Ue=e((()=>{T(),_(),c(),N=i(),He=e=>({row:t,options:n})=>{let r=Array.isArray(n.lines)?n.lines:[];return(0,N.jsx)(`span`,{className:w.stack,"data-ui":`cell-multiline`,children:r.map(n=>{let r=s(t.original,n.accessor);return(0,N.jsxs)(`span`,{"data-emphasis":n.emphasis,children:[n.prefix,f(r)?e.placeholder:String(r)]},n.accessor)})})}})))()}var P,We,Ge,Ke;function qe(){return(qe=e((()=>{T(),_(),k(),P=i(),We=e=>({value:t,options:n})=>{let r=p(t,{locale:D(n.locale)??e.locale,digits:O(n.digits),intl:n.intl});if(r===void 0)return e.empty;let i=D(n.unit);return(0,P.jsxs)(P.Fragment,{children:[r,i&&(0,P.jsx)(`span`,{"data-ui":`cell-unit`,className:w.unit,children:i})]})},Ge=e=>({value:t,options:n})=>ue(t,{locale:D(n.locale)??e.locale,digits:O(n.digits)})??e.empty,Ke=e=>({value:t})=>de(t)??e.empty})))()}var F,Je;function Ye(){return(Ye=e((()=>{T(),_(),c(),k(),F=i(),Je=e=>({value:t,row:n,options:r})=>{if(f(t))return e.empty;let i=Number(t),a=D(r.maxAccessor),o=a?Number(s(n.original,a)):O(r.max)??100,c=o>0?Math.min(1,Math.max(0,i/o)):0,l=Math.round(c*100),u=[...Array.isArray(r.thresholds)?r.thresholds:[]].sort((e,t)=>t.from-e.from).find(e=>l>=e.from)?.tone,ee=r.valueFormat===`raw`?`${p(i,{locale:e.locale,digits:O(r.digits)})}${D(r.unit)??`%`}`:`${l}%`;return(0,F.jsxs)(`span`,{className:w.progress,"data-ui":`cell-progress`,"data-tone":u,children:[(0,F.jsx)(`span`,{"data-ui":`cell-progress-track`,className:w.progressTrack,role:`progressbar`,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":l,"aria-label":D(r.label),children:(0,F.jsx)(`span`,{"data-ui":`cell-progress-fill`,className:w.progressFill,style:{width:`${l}%`}})}),(Ie(r.showValue)??!0)&&(0,F.jsx)(`span`,{"data-ui":`cell-progress-value`,className:w.progressValue,children:ee})]})}})))()}var I,Xe;function Ze(){return(Ze=e((()=>{T(),_(),I=i(),Xe=e=>({value:t,options:n})=>{if(f(t))return e.empty;let r=String(t),i=n.tones??{},a=n.labels??{};return(0,I.jsxs)(`span`,{className:w.status,"data-ui":`cell-status`,"data-tone":i[r]??`neutral`,"data-variant":n.variant===`badge`?`badge`:`dot`,children:[(0,I.jsx)(`span`,{"data-ui":`cell-status-dot`,className:w.statusDot,"aria-hidden":`true`}),(0,I.jsx)(`span`,{"data-ui":`cell-status-label`,className:w.statusLabel,children:a[r]??r})]})}})))()}var Qe,$e;function et(){return(et=e((()=>{T(),l(),k(),Qe=i(),$e=e=>({value:e,row:t,column:n,options:r,emit:i})=>(0,Qe.jsx)(`input`,{type:`checkbox`,role:`switch`,"aria-checked":!!e,className:w.switch,"data-ui":`cell-switch`,"aria-label":D(r.label)??n.header,checked:!!e,disabled:!d(r.enabledWhen,t.original),onChange:e=>i(D(r.action)??`switch`,e.currentTarget.checked)})})))()}var tt,L,nt,rt;function it(){return(it=e((()=>{tt=t(),T(),_(),c(),k(),L=i(),nt=({src:e,alt:t,width:n,height:r,size:i,fallback:a})=>{let[o,s]=(0,tt.useState)(null);return o===e?a:(0,L.jsx)(`img`,{className:w.thumbnail,"data-ui":`cell-thumbnail`,src:e,alt:t,width:n,height:r,loading:`lazy`,style:i,onError:()=>s(e)})},rt=e=>({value:t,row:n,options:r})=>{let{width:i,height:a}=ye(r),o={"--_thumbnail-width":`${i}px`,"--_thumbnail-height":`${a}px`},c=D(r.altAccessor),l=c?String(s(n.original,c)??``):``,u=t=>(0,L.jsx)(`span`,{"data-ui":`cell-thumbnail-placeholder`,className:w.thumbnailPlaceholder,...t?{role:`img`,"aria-label":t}:{"aria-hidden":`true`},style:o,children:e.icon(`no-image`)});return f(t)?u(``):(0,L.jsx)(nt,{src:String(t),alt:l,width:i,height:a,size:o,fallback:u(l)})}})))()}var R,at;function ot(){return(ot=e((()=>{T(),_(),k(),R=i(),at=e=>({value:t,options:n})=>{let r=fe(t);if(!r)return e.empty;let i={locale:D(n.locale)??e.locale,timeZone:D(n.timeZone)??e.timeZone,time:n.time,date:n.date},a=()=>me(r,{locale:i.locale,now:e.now()}),o=n.primary===`date`||n.primary===`relative`?n.primary:`time`,s=o===`relative`?a():o===`date`?g(r,i):h(r,i),c=n.secondary===`none`?void 0:o===`relative`?g(r,i):n.secondary===`relative`||n.relative===!0?a():o===`date`?h(r,i):g(r,i);return(0,R.jsxs)(`span`,{className:w.stack,"data-ui":`cell-timestamp`,children:[(0,R.jsx)(`time`,{dateTime:r.toISOString(),"data-emphasis":n.bold?`high`:void 0,children:s}),c!==void 0&&(0,R.jsx)(`span`,{children:c})]})}})))()}var st,ct;function lt(){return(lt=e((()=>{T(),_(),k(),st=i(),ct=e=>({value:t,options:n})=>{if(f(t))return e.empty;let r=String(t),i=D(n.maxWidth);return(0,st.jsx)(`span`,{className:w.truncate,"data-ui":`cell-truncate`,title:r,style:i?{"--_truncate-max-width":i}:void 0,children:r})}})))()}var z;function ut(){return(ut=e((()=>{Ne(),Re(),te(),Be(),M(),Ue(),qe(),Ye(),k(),Ze(),et(),it(),ot(),lt(),z=(e={})=>{let t=Fe(e);return{text:u,composite:ne,number:We(t),bytes:Ge(t),duration:Ke(t),boolean:Le(t),timestamp:at(t),multiline:He(t),status:Xe(t),thumbnail:rt(t),link:Ve(t),actions:Me(t),switch:$e(t),progress:Je(t),truncate:ct(t),icon:ze(t)}},z()})))()}var B,dt,ft,V,H,U,W,G,K,q,J,Y,X,Z,Q,$,pt;function mt(){return(mt=e((()=>{a(),r(),ut(),ce(),ae(),B=new Map,dt=({locale:e,timeZone:t,placeholder:n})=>{let r=JSON.stringify([e,t,n]),i=B.get(r)??z({locale:e,timeZone:t,placeholder:n,icons:ee,now:()=>se});return B.set(r,i),i},ft=({locale:e,timeZone:t,placeholder:n,schema:r,data:i,...a})=>({schema:r,data:i,...a,cells:a.cells??dt({locale:e,timeZone:t,placeholder:n})}),V={completed:`success`,processing:`info`,failed:`danger`},H=o.meta({title:`Components/Table/Cells`,component:le,args:{...ie(),data:oe,locale:`en-GB`,timeZone:`UTC`,placeholder:`—`},argTypes:{locale:{control:`select`,options:[`en-GB`,`en-US`,`ja-JP`,`de-DE`],description:`How numbers and dates are written. Defaults to the browser’s locale.`},timeZone:{control:`select`,options:[`UTC`,`Asia/Tokyo`,`Europe/London`,`America/New_York`],description:`The time zone timestamps are shown in. Defaults to the browser’s.`},placeholder:{control:`text`,description:`What an empty value shows.`}},parameters:{layout:`fullscreen`,toProps:ft,report:re,controls:{include:[`locale`,`timeZone`,`placeholder`]},docs:{description:{component:"The 16 standard cells. A column names the cell it wants in the schema (`cell: { type: 'status', options: { … } }`) and the table is given the set once, as `cells`. A cell reads its settings from the column’s `options`, which are plain JSON, and reports what the user does through the table’s `onCellAction`."}},kit:{imports:`import { createTableCells, DataTable } from '@future-standard-ui/table';

// Once for the app. Every table is given the same set.
const cells = createTableCells({ locale: 'en-GB', timeZone: 'UTC' });`,guides:{"Reference: every cell, its options, and writing your own":`guides-table-cells--docs`}},snippet:{named:{clips:oe},props:{cells:`cells`}}}}),U=H.story({args:{schema:{rowKey:`id`,columns:[{id:`thumb`,header:`Preview`,cell:{type:`thumbnail`,options:{altAccessor:`name`}}},{id:`name`,header:`Clip`,emphasis:`high`,cell:{type:`link`,options:{action:`open-clip`}}},{id:`camera`,header:`Camera`,accessor:`camera.name`},{id:`status`,header:`Status`,cell:{type:`status`,options:{tones:V,variant:`badge`}}},{id:`start`,header:`Started`,cell:{type:`timestamp`}},{id:`durationSec`,header:`Length`,align:`end`,cell:{type:`duration`}},{id:`sizeBytes`,header:`Size`,align:`end`,cell:{type:`bytes`}},{id:`actions`,header:`Actions`,cell:{type:`actions`,options:{actions:[{id:`play`,label:`Play`,icon:`play`},{id:`delete`,label:`Delete`,icon:`delete`,iconOnly:!0,design:`danger`}]}}}]}}}),W=H.story({tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[{id:`name`,header:`text`},{id:`note`,header:`truncate`,cell:{type:`truncate`,options:{maxWidth:`160px`}}},{id:`summary`,header:`multiline`,cell:{type:`multiline`,options:{lines:[{accessor:`name`,emphasis:`high`},{accessor:`camera.name`,emphasis:`low`,prefix:`Camera: `}]}}},{id:`pair`,header:`composite`,cell:{type:`composite`,options:{parts:[{accessor:`frames`,unit:`f`},{accessor:`durationSec`,label:`Len`}]}}}]}}}),G=H.story({tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[{id:`frames`,header:`number`,align:`end`,cell:{type:`number`,options:{unit:`f`}}},{id:`sizeBytes`,header:`bytes`,align:`end`,cell:{type:`bytes`}},{id:`durationSec`,header:`duration`,align:`end`,cell:{type:`duration`}},{id:`storage`,header:`progress`,accessor:`storage.used`,cell:{type:`progress`,options:{maxAccessor:`storage.total`,label:`Storage used`,thresholds:[{from:0,tone:`success`},{from:75,tone:`warning`},{from:90,tone:`danger`}]}}}]}}}),K=H.story({name:`Dates and times`,tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[{id:`start`,header:`timestamp`,cell:{type:`timestamp`}},{id:`started`,header:`date, then how long ago`,accessor:`start`,cell:{type:`timestamp`,options:{primary:`date`,secondary:`relative`}}},{id:`day`,header:`date only`,accessor:`start`,cell:{type:`timestamp`,options:{primary:`date`,secondary:`none`}}},{id:`ago`,header:`how long ago`,accessor:`start`,cell:{type:`timestamp`,options:{primary:`relative`}}}]}}}),q=H.story({name:`Status and flags`,tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[{id:`state`,header:`status`,accessor:`status`,cell:{type:`status`,options:{tones:V}}},{id:`status`,header:`status, as a badge`,cell:{type:`status`,options:{tones:V,labels:{failed:`Failed to process`},variant:`badge`}}},{id:`starred`,header:`boolean`,cell:{type:`boolean`,options:{yes:`Starred`}}},{id:`kind`,header:`icon`,cell:{type:`icon`,options:{icons:{video:`play`,snapshot:`camera`},labels:{video:`Video`}}}}]}}}),J=H.story({name:`Pictures and links`,tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[{id:`thumb`,header:`thumbnail`,cell:{type:`thumbnail`,options:{altAccessor:`name`}}},{id:`still`,header:`thumbnail, 4 by 3`,accessor:`thumb`,cell:{type:`thumbnail`,options:{aspectRatio:`4/3`,width:48}}},{id:`camera`,header:`link to a URL`,accessor:`camera.name`,cell:{type:`link`,options:{href:`/cameras/{camera.id}/overview`}}},{id:`open`,header:`link that reports an action`,accessor:`name`,cell:{type:`link`,options:{action:`open-clip`}}}]}}}),Y={thumb:{id:`thumb`,header:`Preview`,cell:{type:`thumbnail`,options:{altAccessor:`name`}}},kind:{id:`kind`,header:``,cell:{type:`icon`,options:{icons:{video:`play`,snapshot:`camera`}}}},name:{id:`name`,header:`Clip`},status:{id:`status`,header:`Status`,cell:{type:`status`,options:{tones:V}}}},X=H.story({name:`Row lines`,tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[Y.thumb,Y.kind,Y.name,Y.status]}},parameters:{each:[{schema:{rowKey:`id`,columns:[Y.thumb,Y.kind,Y.name,Y.status]}},{schema:{rowKey:`id`,columns:[{...Y.thumb,divider:!0},{...Y.kind,divider:!0},Y.name,Y.status]}},{schema:{rowKey:`id`,columns:[Y.thumb,Y.kind,Y.name,{...Y.status,divider:!1}]}}]}}),Z=H.story({name:`Switches and actions`,tags:[`!dev`],args:{schema:{rowKey:`id`,columns:[{id:`name`,header:`Clip`},{id:`enabled`,header:`switch`,cell:{type:`switch`,options:{label:`Enable clip`,enabledWhen:{accessor:`status`,not:`failed`}}}},{id:`actions`,header:`actions`,cell:{type:`actions`,options:{actions:[{id:`play`,label:`Play`,icon:`play`,visibleWhen:{accessor:`kind`,equals:`video`}},{id:`download`,label:`Download`,enabledWhen:{accessor:`status`,equals:`completed`}},{id:`delete`,label:`Delete`,icon:`delete`,iconOnly:!0,design:`danger`}]}}}]}}}),Q=H.story({tags:[`test-only`],args:{schema:{rowKey:`id`,columns:[{id:`thumb`,header:`Preview`,cell:{type:`thumbnail`,options:{altAccessor:`name`}}},{id:`still`,header:`Still`,accessor:`thumb`,cell:{type:`thumbnail`,options:{aspectRatio:`4/3`,width:48}}},{id:`name`,header:`Clip`},{id:`camera`,header:`Camera`,accessor:`camera.name`,cell:{type:`link`,options:{href:`/cameras/{camera.id}/overview`,target:`_blank`}}},{id:`open`,header:`Open`,accessor:`name`,cell:{type:`link`}},{id:`status`,header:`Status`,cell:{type:`status`,options:{tones:{completed:`success`,processing:`info`,failed:`danger`},labels:{failed:`Failed to process`},variant:`badge`}}},{id:`state`,header:`State`,accessor:`status`,cell:{type:`status`,options:{tones:{completed:`success`}}}},{id:`start`,header:`Start`,cell:{type:`timestamp`,options:{bold:!0}}},{id:`started`,header:`Started`,accessor:`start`,cell:{type:`timestamp`,options:{primary:`date`,secondary:`relative`}}},{id:`day`,header:`Day`,accessor:`start`,cell:{type:`timestamp`,options:{primary:`date`,secondary:`none`}}},{id:`ago`,header:`Ago`,accessor:`start`,cell:{type:`timestamp`,options:{primary:`relative`}}},{id:`frames`,header:`Frames`,align:`end`,cell:{type:`number`,options:{unit:`f`}}},{id:`sizeBytes`,header:`Size`,align:`end`,cell:{type:`bytes`}},{id:`durationSec`,header:`Length`,align:`end`,cell:{type:`duration`}},{id:`starred`,header:`Starred`,cell:{type:`boolean`,options:{yes:`Starred`}}},{id:`summary`,header:`Summary`,cell:{type:`multiline`,options:{lines:[{accessor:`name`,emphasis:`high`},{accessor:`camera.name`,emphasis:`low`,prefix:`Camera: `}]}}},{id:`pair`,header:`Pair`,cell:{type:`composite`,options:{parts:[{accessor:`frames`,unit:`f`},{accessor:`durationSec`,label:`Len`}]}}},{id:`enabled`,header:`Enabled`,cell:{type:`switch`,options:{label:`Enable clip`,enabledWhen:{accessor:`status`,not:`failed`}}}},{id:`storage`,header:`Storage`,accessor:`storage.used`,cell:{type:`progress`,options:{maxAccessor:`storage.total`,label:`Storage used`,thresholds:[{from:0,tone:`success`},{from:75,tone:`warning`},{from:90,tone:`danger`}]}}},{id:`note`,header:`Note`,cell:{type:`truncate`,options:{maxWidth:`160px`}}},{id:`kind`,header:`Kind`,cell:{type:`icon`,options:{icons:{video:`play`,snapshot:`camera`},labels:{video:`Video`}}}},{id:`actions`,header:`Actions`,pin:`end`,width:`160px`,cell:{type:`actions`,options:{actions:[{id:`play`,label:`Play`,icon:`play`,visibleWhen:{accessor:`kind`,equals:`video`}},{id:`download`,label:`Download`,enabledWhen:{accessor:`status`,equals:`completed`}},{id:`delete`,label:`Delete`,icon:`delete`,iconOnly:!0,design:`danger`}]}}}]}},parameters:{covers:`Every standard cell type from JSON options, with typical, threshold-tripping and empty values, and the actions cells report`},play:n([{click:`[data-action="play"]`,nth:0,label:`click the play action on the first row`},{click:`[data-action="delete"]`,nth:1,label:`click the icon-only delete on the second row`},{click:`input[role="switch"]`,nth:0,label:`flip the switch on the first row`},{click:`td[data-column="open"] button`,nth:0,label:`click a link that has no URL: the action is named after its column`}])}),$=H.story({name:`Picture that fails to load`,tags:[`test-only`],args:{schema:{rowKey:`id`,columns:[{id:`thumb`,header:`Preview`,cell:{type:`thumbnail`,options:{altAccessor:`name`}}},{id:`name`,header:`Clip`}]}},parameters:{covers:`A thumbnail whose picture does not load, and one with no picture: both show the placeholder with the no-image icon, the first keeping its description`},play:n([{fail:`[data-ui="cell-thumbnail"]`,nth:0,label:`the first row's picture fails to load`}])}),pt=[`Default`,`Text`,`Numbers`,`DatesAndTimes`,`StatusAndFlags`,`PicturesAndLinks`,`RowLines`,`SwitchesAndActions`,`CellsGallery`,`PictureThatFailsToLoad`],U.input.parameters={...U.input.parameters,docs:{...U.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'thumb',
          header: 'Preview',
          cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
        },
        {
          id: 'name',
          header: 'Clip',
          emphasis: 'high',
          cell: { type: 'link', options: { action: 'open-clip' } },
        },
        { id: 'camera', header: 'Camera', accessor: 'camera.name' },
        {
          id: 'status',
          header: 'Status',
          cell: { type: 'status', options: { tones: statusTones, variant: 'badge' } },
        },
        { id: 'start', header: 'Started', cell: { type: 'timestamp' } },
        { id: 'durationSec', header: 'Length', align: 'end', cell: { type: 'duration' } },
        { id: 'sizeBytes', header: 'Size', align: 'end', cell: { type: 'bytes' } },
        {
          id: 'actions',
          header: 'Actions',
          cell: {
            type: 'actions',
            options: {
              actions: [
                { id: 'play', label: 'Play', icon: 'play' },
                { id: 'delete', label: 'Delete', icon: 'delete', iconOnly: true, design: 'danger' },
              ],
            },
          },
        },
      ],
    },
  },
})`,...U.input.parameters?.docs?.source},description:{story:`A table of clips using the cells most screens need: a picture, a link, a status, a time, a
length, a size and a row of actions. The controls are the settings the cells are made with.`,...U.input.parameters?.docs?.description}}},W.input.parameters={...W.input.parameters,docs:{...W.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'text' },
        {
          id: 'note',
          header: 'truncate',
          cell: { type: 'truncate', options: { maxWidth: '160px' } },
        },
        {
          id: 'summary',
          header: 'multiline',
          cell: {
            type: 'multiline',
            options: {
              lines: [
                { accessor: 'name', emphasis: 'high' },
                { accessor: 'camera.name', emphasis: 'low', prefix: 'Camera: ' },
              ],
            },
          },
        },
        {
          id: 'pair',
          header: 'composite',
          cell: {
            type: 'composite',
            options: {
              parts: [
                { accessor: 'frames', unit: 'f' },
                { accessor: 'durationSec', label: 'Len' },
              ],
            },
          },
        },
      ],
    },
  },
})`,...W.input.parameters?.docs?.source},description:{story:"`text` is the cell a column gets when it names none. `truncate` cuts long text to a width,\n`multiline` stacks several values of the row, and `composite` puts several on one line.",...W.input.parameters?.docs?.description}}},G.input.parameters={...G.input.parameters,docs:{...G.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'frames',
          header: 'number',
          align: 'end',
          cell: { type: 'number', options: { unit: 'f' } },
        },
        { id: 'sizeBytes', header: 'bytes', align: 'end', cell: { type: 'bytes' } },
        { id: 'durationSec', header: 'duration', align: 'end', cell: { type: 'duration' } },
        {
          id: 'storage',
          header: 'progress',
          accessor: 'storage.used',
          cell: {
            type: 'progress',
            options: {
              maxAccessor: 'storage.total',
              label: 'Storage used',
              thresholds: [
                { from: 0, tone: 'success' },
                { from: 75, tone: 'warning' },
                { from: 90, tone: 'danger' },
              ],
            },
          },
        },
      ],
    },
  },
})`,...G.input.parameters?.docs?.source},description:{story:"`number` follows the locale and can carry a unit; `bytes` and `duration` choose their own\nunits; `progress` is a bar against a maximum, toned by thresholds.",...G.input.parameters?.docs?.description}}},K.input.parameters={...K.input.parameters,docs:{...K.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Dates and times',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'start', header: 'timestamp', cell: { type: 'timestamp' } },
        {
          id: 'started',
          header: 'date, then how long ago',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'date', secondary: 'relative' } },
        },
        {
          id: 'day',
          header: 'date only',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'date', secondary: 'none' } },
        },
        {
          id: 'ago',
          header: 'how long ago',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'relative' } },
        },
      ],
    },
  },
})`,...K.input.parameters?.docs?.source},description:{story:"`timestamp` shows a time, a date, or how long ago, on one line or two. The examples treat\nnoon on 3 September 2026 as now.",...K.input.parameters?.docs?.description}}},q.input.parameters={...q.input.parameters,docs:{...q.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Status and flags',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'state',
          header: 'status',
          accessor: 'status',
          cell: { type: 'status', options: { tones: statusTones } },
        },
        {
          id: 'status',
          header: 'status, as a badge',
          cell: {
            type: 'status',
            options: {
              tones: statusTones,
              labels: { failed: 'Failed to process' },
              variant: 'badge',
            },
          },
        },
        {
          id: 'starred',
          header: 'boolean',
          cell: { type: 'boolean', options: { yes: 'Starred' } },
        },
        {
          id: 'kind',
          header: 'icon',
          cell: {
            type: 'icon',
            options: { icons: { video: 'play', snapshot: 'camera' }, labels: { video: 'Video' } },
          },
        },
      ],
    },
  },
})`,...q.input.parameters?.docs?.source},description:{story:"`status` maps a value to a tone and a label, as a dot or a badge. `boolean` shows a yes or a\nno, and `icon` maps a value to one of the icons the cells were made with.",...q.input.parameters?.docs?.description}}},J.input.parameters={...J.input.parameters,docs:{...J.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Pictures and links',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'thumb',
          header: 'thumbnail',
          cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
        },
        {
          id: 'still',
          header: 'thumbnail, 4 by 3',
          accessor: 'thumb',
          cell: { type: 'thumbnail', options: { aspectRatio: '4/3', width: 48 } },
        },
        {
          id: 'camera',
          header: 'link to a URL',
          accessor: 'camera.name',
          cell: { type: 'link', options: { href: '/cameras/{camera.id}/overview' } },
        },
        {
          id: 'open',
          header: 'link that reports an action',
          accessor: 'name',
          cell: { type: 'link', options: { action: 'open-clip' } },
        },
      ],
    },
  },
})`,...J.input.parameters?.docs?.source},description:{story:"`thumbnail` is a picture at a fixed size, with a placeholder when there is none or it does not\nload; the placeholder shows the `no-image` icon when the screen supplies one. `link` goes to a\nURL made from the row, or reports an action for the screen to handle.",...J.input.parameters?.docs?.description}}},X.input.parameters={...X.input.parameters,docs:{...X.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Row lines',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [lineColumns.thumb, lineColumns.kind, lineColumns.name, lineColumns.status],
    },
  },
  parameters: {
    each: [
      {
        schema: {
          rowKey: 'id',
          columns: [lineColumns.thumb, lineColumns.kind, lineColumns.name, lineColumns.status],
        },
      },
      {
        schema: {
          rowKey: 'id',
          columns: [
            { ...lineColumns.thumb, divider: true },
            { ...lineColumns.kind, divider: true },
            lineColumns.name,
            lineColumns.status,
          ],
        },
      },
      {
        schema: {
          rowKey: 'id',
          columns: [
            lineColumns.thumb,
            lineColumns.kind,
            lineColumns.name,
            { ...lineColumns.status, divider: false },
          ],
        },
      },
    ] satisfies Each<Props>,
  },
})`,...X.input.parameters?.docs?.source},description:{story:"The line under a row starts at the first text column: the pictures before it, `thumbnail` and\n`icon` cells, draw none, nor do the select and expand columns. A column's `divider` overrides\nthat, in its header too: `true` draws the line under it, `false` leaves it out. In the boxed\nappearance every column draws it.",...X.input.parameters?.docs?.description}}},Z.input.parameters={...Z.input.parameters,docs:{...Z.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Switches and actions',
  tags: ['!dev'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        { id: 'name', header: 'Clip' },
        {
          id: 'enabled',
          header: 'switch',
          cell: {
            type: 'switch',
            options: { label: 'Enable clip', enabledWhen: { accessor: 'status', not: 'failed' } },
          },
        },
        {
          id: 'actions',
          header: 'actions',
          cell: {
            type: 'actions',
            options: {
              actions: [
                {
                  id: 'play',
                  label: 'Play',
                  icon: 'play',
                  visibleWhen: { accessor: 'kind', equals: 'video' },
                },
                {
                  id: 'download',
                  label: 'Download',
                  enabledWhen: { accessor: 'status', equals: 'completed' },
                },
                { id: 'delete', label: 'Delete', icon: 'delete', iconOnly: true, design: 'danger' },
              ],
            },
          },
        },
      ],
    },
  },
})`,...Z.input.parameters?.docs?.source},description:{story:"`switch` and `actions` are the cells a user presses. Neither changes anything itself: each\nreports to `onCellAction`, and a condition on the row can disable or hide a control.",...Z.input.parameters?.docs?.description}}},Q.input.parameters={...Q.input.parameters,docs:{...Q.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'thumb',
          header: 'Preview',
          cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
        },
        {
          id: 'still',
          header: 'Still',
          accessor: 'thumb',
          cell: { type: 'thumbnail', options: { aspectRatio: '4/3', width: 48 } },
        },
        { id: 'name', header: 'Clip' },
        {
          id: 'camera',
          header: 'Camera',
          accessor: 'camera.name',
          cell: {
            type: 'link',
            options: { href: '/cameras/{camera.id}/overview', target: '_blank' },
          },
        },
        {
          id: 'open',
          header: 'Open',
          accessor: 'name',
          // No \`action\` option: the action is named after the column.
          cell: { type: 'link' },
        },
        {
          id: 'status',
          header: 'Status',
          cell: {
            type: 'status',
            options: {
              tones: { completed: 'success', processing: 'info', failed: 'danger' },
              labels: { failed: 'Failed to process' },
              variant: 'badge',
            },
          },
        },
        {
          id: 'state',
          header: 'State',
          accessor: 'status',
          cell: { type: 'status', options: { tones: { completed: 'success' } } },
        },
        { id: 'start', header: 'Start', cell: { type: 'timestamp', options: { bold: true } } },
        {
          id: 'started',
          header: 'Started',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'date', secondary: 'relative' } },
        },
        {
          id: 'day',
          header: 'Day',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'date', secondary: 'none' } },
        },
        {
          id: 'ago',
          header: 'Ago',
          accessor: 'start',
          cell: { type: 'timestamp', options: { primary: 'relative' } },
        },
        {
          id: 'frames',
          header: 'Frames',
          align: 'end',
          cell: { type: 'number', options: { unit: 'f' } },
        },
        { id: 'sizeBytes', header: 'Size', align: 'end', cell: { type: 'bytes' } },
        { id: 'durationSec', header: 'Length', align: 'end', cell: { type: 'duration' } },
        {
          id: 'starred',
          header: 'Starred',
          cell: { type: 'boolean', options: { yes: 'Starred' } },
        },
        {
          id: 'summary',
          header: 'Summary',
          cell: {
            type: 'multiline',
            options: {
              lines: [
                { accessor: 'name', emphasis: 'high' },
                { accessor: 'camera.name', emphasis: 'low', prefix: 'Camera: ' },
              ],
            },
          },
        },
        {
          id: 'pair',
          header: 'Pair',
          cell: {
            type: 'composite',
            options: {
              parts: [
                { accessor: 'frames', unit: 'f' },
                { accessor: 'durationSec', label: 'Len' },
              ],
            },
          },
        },
        {
          id: 'enabled',
          header: 'Enabled',
          cell: {
            type: 'switch',
            options: { label: 'Enable clip', enabledWhen: { accessor: 'status', not: 'failed' } },
          },
        },
        {
          id: 'storage',
          header: 'Storage',
          accessor: 'storage.used',
          cell: {
            type: 'progress',
            options: {
              maxAccessor: 'storage.total',
              label: 'Storage used',
              thresholds: [
                { from: 0, tone: 'success' },
                { from: 75, tone: 'warning' },
                { from: 90, tone: 'danger' },
              ],
            },
          },
        },
        { id: 'note', header: 'Note', cell: { type: 'truncate', options: { maxWidth: '160px' } } },
        {
          id: 'kind',
          header: 'Kind',
          cell: {
            type: 'icon',
            options: { icons: { video: 'play', snapshot: 'camera' }, labels: { video: 'Video' } },
          },
        },
        {
          id: 'actions',
          header: 'Actions',
          pin: 'end',
          width: '160px',
          cell: {
            type: 'actions',
            options: {
              actions: [
                {
                  id: 'play',
                  label: 'Play',
                  icon: 'play',
                  visibleWhen: { accessor: 'kind', equals: 'video' },
                },
                {
                  id: 'download',
                  label: 'Download',
                  enabledWhen: { accessor: 'status', equals: 'completed' },
                },
                { id: 'delete', label: 'Delete', icon: 'delete', iconOnly: true, design: 'danger' },
              ],
            },
          },
        },
      ],
    },
  },
  parameters: {
    covers:
      'Every standard cell type from JSON options, with typical, threshold-tripping and empty values, and the actions cells report',
  },
  play: steps([
    { click: '[data-action="play"]', nth: 0, label: 'click the play action on the first row' },
    {
      click: '[data-action="delete"]',
      nth: 1,
      label: 'click the icon-only delete on the second row',
    },
    { click: 'input[role="switch"]', nth: 0, label: 'flip the switch on the first row' },
    {
      click: 'td[data-column="open"] button',
      nth: 0,
      label: 'click a link that has no URL: the action is named after its column',
    },
  ]),
})`,...Q.input.parameters?.docs?.source}}},$.input.parameters={...$.input.parameters,docs:{...$.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Picture that fails to load',
  tags: ['test-only'],
  args: {
    schema: {
      rowKey: 'id',
      columns: [
        {
          id: 'thumb',
          header: 'Preview',
          cell: { type: 'thumbnail', options: { altAccessor: 'name' } },
        },
        { id: 'name', header: 'Clip' },
      ],
    },
  },
  parameters: {
    covers:
      'A thumbnail whose picture does not load, and one with no picture: both show the placeholder with the no-image icon, the first keeping its description',
  },
  play: steps([
    { fail: '[data-ui="cell-thumbnail"]', nth: 0, label: "the first row's picture fails to load" },
  ]),
})`,...$.input.parameters?.docs?.source}}}})))()}mt();export{Q as CellsGallery,K as DatesAndTimes,U as Default,G as Numbers,$ as PictureThatFailsToLoad,J as PicturesAndLinks,X as RowLines,q as StatusAndFlags,Z as SwitchesAndActions,W as Text,pt as __namedExportsOrder};