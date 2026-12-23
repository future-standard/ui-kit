import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{B as t,H as n,V as r,a as i,i as a,n as o,r as s,w as c}from"./iframe-BIhTYrFO.js";var l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{l=`_button_im07s_11`,u=`_button-press_im07s_492`,d=`_button-press-lifted_im07s_492`,f=`_label_im07s_304`,p=`_area_im07s_321`,m=`_icon_im07s_380`,h=`_spinner_im07s_402`,g=`_button-spin_im07s_492`,_=`_track_im07s_419`,v=`_arc_im07s_420`,y=`_button-arc_im07s_492`,b={button:l,buttonPress:u,buttonPressLifted:d,label:f,area:p,icon:m,spinner:h,buttonSpin:g,track:_,arc:v,buttonArc:y}})))()}var S,C,w,T,E;function D(){return(D=e((()=>{S=t(),x(),C=c(),w=e=>e!=null&&e!==!1&&e!==``,T=()=>{try{return!0}catch{return!1}},E=({design:e=`primary`,size:t=`normal`,type:n=`button`,icon:r,iconPosition:i=`start`,loading:a=!1,fullWidth:o=!1,shadow:s=!1,disabled:c,className:l,children:u,...d})=>{let f=w(u),p=w(r),m=p&&!f,h=!!(d[`aria-label`]||d[`aria-labelledby`]);return(0,S.useEffect)(()=>{m&&!h&&!T()&&console.warn(`Button: an icon-only button needs aria-label or aria-labelledby; there is no text to read out.`)},[m,h]),(0,C.jsxs)(`button`,{type:n,"data-ui":`button`,"data-design":e,"data-size":t,"data-icon-position":i,"data-icon":p?`true`:void 0,"data-icon-only":m?`true`:void 0,"data-loading":a?`true`:void 0,"data-full-width":o?`true`:void 0,"data-shadow":s?`true`:void 0,"aria-busy":a?!0:void 0,className:[b.button,l].filter(Boolean).join(` `),disabled:!!(c||a),...d,children:[f&&(0,C.jsx)(`span`,{"data-ui":`button-label`,className:b.label,children:u}),(0,C.jsxs)(`span`,{"data-ui":`button-area`,className:b.area,"aria-hidden":`true`,children:[p&&(0,C.jsx)(`span`,{"data-ui":`button-icon`,className:b.icon,children:r}),(0,C.jsxs)(`svg`,{"data-ui":`button-spinner`,className:b.spinner,viewBox:`0 0 16 16`,"aria-hidden":`true`,children:[(0,C.jsx)(`circle`,{className:b.track,cx:`8`,cy:`8`,r:`6.5`}),(0,C.jsx)(`circle`,{className:b.arc,cx:`8`,cy:`8`,r:`6.5`,pathLength:`100`})]})]})]})}})))()}var O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K,q,J,Y;function X(){return(X=e((()=>{r(),o(),a(),D(),O=c(),n(),{expect:k,fn:A}=__STORYBOOK_MODULE_TEST__,j=()=>(0,O.jsxs)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[(0,O.jsx)(`path`,{d:`M12 3v12`}),(0,O.jsx)(`path`,{d:`M7 10l5 5 5-5`}),(0,O.jsx)(`path`,{d:`M5 21h14`})]}),M=(0,O.jsx)(j,{}),N=s.meta({title:`Components/Button`,component:E,args:{children:`Save`,onClick:A()},argTypes:{design:{control:`select`,options:[`primary`,`secondary`,`warning`,`outline`,`text-only`]},size:{control:`select`,options:[`xsmall`,`small`,`normal`,`large`]},iconPosition:{control:`inline-radio`,options:[`start`,`end`]},fullWidth:{control:`boolean`},shadow:{control:`boolean`},icon:{control:`boolean`,mapping:{true:M,false:void 0}}},parameters:{snippet:{props:{icon:`<DownloadIcon />`}}}}),P=N.story({}),F=N.story({tags:[`!dev`],parameters:{each:[{design:`primary`,children:`Primary`},{design:`secondary`,children:`Secondary`},{design:`warning`,children:`Warning`},{design:`outline`,children:`Outline`},{design:`text-only`,children:`Text only`}]}}),I=N.story({tags:[`!dev`],parameters:{each:[{size:`xsmall`,children:`XSmall`},{size:`small`,children:`Small`},{size:`normal`,children:`Normal`},{size:`large`,children:`Large`}]}}),L=N.story({name:`With an icon`,args:{design:`secondary`},parameters:{each:[{icon:M,children:`Export`},{icon:M,iconPosition:`end`,children:`Export`},{icon:M,children:void 0,"aria-label":`Export`}]}}),R=N.story({args:{loading:!0},parameters:{each:[{children:`Saving…`},{iconPosition:`end`,children:`Saving…`},{design:`secondary`,icon:M,children:`Exporting…`},{design:`secondary`,icon:M,children:void 0,"aria-label":`Exporting`}]},play:async({canvas:e,userEvent:t,args:n})=>{for(let n of e.getAllByRole(`button`))await k(n).toBeDisabled(),await t.click(n);await k(n.onClick).not.toHaveBeenCalled()}}),z=N.story({tags:[`!dev`],parameters:{each:[{children:`Flat`},{shadow:!0,children:`Lifted`},{design:`secondary`,shadow:!0,children:`Lifted`}]}}),B=N.story({name:`Full width`,tags:[`!dev`],args:{design:`secondary`,fullWidth:!0},parameters:{each:[{icon:M,children:`Export the selected clips`},{icon:M,children:`Export`},{icon:M,iconPosition:`end`,children:`Next`}]}}),V=N.story({name:`Customised by a product`,tags:[`!dev`],args:{children:`Confirm`},parameters:{each:[{},{className:`product-confirm`},{className:`product-confirm`,design:`secondary`}]}}),H=N.story({tags:[`test-only`],play:async({canvas:e,userEvent:t,args:n})=>{let r=e.getAllByRole(`button`,{name:`Save`});for(let e of r)await t.click(e);await k(n.onClick).toHaveBeenCalledTimes(r.length)}}),U=N.story({tags:[`test-only`],args:{disabled:!0},play:async({canvas:e,userEvent:t,args:n})=>{for(let n of e.getAllByRole(`button`))await k(n).toBeDisabled(),await t.click(n);await k(n.onClick).not.toHaveBeenCalled()}}),W=N.story({tags:[`test-only`],args:{type:`submit`,children:`Send`}}),G=N.story({tags:[`test-only`],args:{className:`my-own-class`}}),K=N.story({tags:[`test-only`],args:{children:`Save`},play:i([{label:`starts loading`,update:{loading:!0}},{label:`finishes`,update:{loading:!1}}])}),q=N.story({tags:[`test-only`],args:{design:`secondary`,icon:M,children:`Export`},play:i([{label:`starts loading`,update:{loading:!0}},{label:`finishes`,update:{loading:!1}}])}),J=N.story({tags:[`test-only`],parameters:{each:[{design:`secondary`,size:`large`,children:`Composed`},{id:`save`,name:`intent`,value:`save`,title:`Save changes`,"aria-pressed":`true`},{children:void 0},{loading:!0,icon:M,iconPosition:`end`,children:`Favourite`},{loading:!0,disabled:!0,children:`Busy`}]}}),Y=[`Default`,`Designs`,`Sizes`,`WithIcon`,`Loading`,`Shadow`,`FullWidth`,`Customised`,`Pressed`,`Disabled`,`Submit`,`ExtraClass`,`StartsLoadingWithoutIcon`,`StartsLoading`,`Combinations`],P.input.parameters={...P.input.parameters,docs:{...P.input.parameters?.docs,source:{originalSource:`meta.story({})`,...P.input.parameters?.docs?.source},description:{story:`The button as it comes: the primary design at the normal size.`,...P.input.parameters?.docs?.description}}},F.input.parameters={...F.input.parameters,docs:{...F.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { design: 'primary', children: 'Primary' },
      { design: 'secondary', children: 'Secondary' },
      { design: 'warning', children: 'Warning' },
      { design: 'outline', children: 'Outline' },
      { design: 'text-only', children: 'Text only' },
    ] satisfies Each<ButtonProps>,
  },
})`,...F.input.parameters?.docs?.source},description:{story:`The design sets the button's colours, which come from the theme.`,...F.input.parameters?.docs?.description}}},I.input.parameters={...I.input.parameters,docs:{...I.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { size: 'xsmall', children: 'XSmall' },
      { size: 'small', children: 'Small' },
      { size: 'normal', children: 'Normal' },
      { size: 'large', children: 'Large' },
    ] satisfies Each<ButtonProps>,
  },
})`,...I.input.parameters?.docs?.source},description:{story:"Four sizes. `normal` is the default.",...I.input.parameters?.docs?.description}}},L.input.parameters={...L.input.parameters,docs:{...L.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'With an icon',
  args: { design: 'secondary' },
  parameters: {
    each: [
      { icon, children: 'Export' },
      { icon, iconPosition: 'end', children: 'Export' },
      { icon, children: undefined, 'aria-label': 'Export' },
    ] satisfies Each<ButtonProps>,
  },
})`,...L.input.parameters?.docs?.source},description:{story:"An icon sits in an area of its own, set off from the label by a divider: before the label, or\nafter it with `iconPosition='end'`. With no label the button is only the icon, and then it needs\n`aria-label`: there is no text to read out.",...L.input.parameters?.docs?.description}}},R.input.parameters={...R.input.parameters,docs:{...R.input.parameters?.docs,source:{originalSource:`meta.story({
  args: { loading: true },
  parameters: {
    each: [
      { children: 'Saving…' },
      { iconPosition: 'end', children: 'Saving…' },
      { design: 'secondary', icon, children: 'Exporting…' },
      { design: 'secondary', icon, children: undefined, 'aria-label': 'Exporting' },
    ] satisfies Each<ButtonProps>,
  },
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button')) {
      await expect(button).toBeDisabled();
      await userEvent.click(button);
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
})`,...R.input.parameters?.docs?.source},description:{story:`While loading, the button cannot be pressed and a spinner shows where the icon is. A button with
no icon slides an area open for the spinner, before the label or after it.`,...R.input.parameters?.docs?.description}}},z.input.parameters={...z.input.parameters,docs:{...z.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { children: 'Flat' },
      { shadow: true, children: 'Lifted' },
      { design: 'secondary', shadow: true, children: 'Lifted' },
    ] satisfies Each<ButtonProps>,
  },
})`,...z.input.parameters?.docs?.source},description:{story:"`shadow` lifts the button off the page with a drop shadow, which deepens on hover.",...z.input.parameters?.docs?.description}}},B.input.parameters={...B.input.parameters,docs:{...B.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Full width',
  tags: ['!dev'],
  args: { design: 'secondary', fullWidth: true },
  parameters: {
    each: [
      { icon, children: 'Export the selected clips' },
      { icon, children: 'Export' },
      { icon, iconPosition: 'end', children: 'Next' },
    ] satisfies Each<ButtonProps>,
  },
})`,...B.input.parameters?.docs?.source},description:{story:"`fullWidth` fills the width it is given and starts the label at the start edge, so buttons of\nequal width line up their labels whatever each label's length.",...B.input.parameters?.docs?.description}}},V.input.parameters={...V.input.parameters,docs:{...V.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Customised by a product',
  tags: ['!dev'],
  args: { children: 'Confirm' },
  parameters: {
    each: [
      {},
      { className: 'product-confirm' },
      { className: 'product-confirm', design: 'secondary' },
    ] satisfies Each<ButtonProps>,
  },
})`,...V.input.parameters?.docs?.source},description:{story:`A product changes one button by setting the button's own values (\`--_<thing>\`) in a layer of its
own, declared after the kit's. Here the product's stylesheet makes a button taller and green,
whatever its design:

\`\`\`css
@layer component, overrides;

@layer overrides {
  [data-ui="button"].product-confirm {
    --_height: 56px;
    --_background-color: var(--green-9);
    --_border-color: var(--green-9);
    --_text-color: var(--white-1);
  }
}
\`\`\`

\`data-ui="button"\` is the button's name for styling and does not change between versions. The
hover and active colours are set the same way. To change every button of a design, set the
theme's tokens instead (\`--button-secondary-background-color\`).`,...V.input.parameters?.docs?.description}}},H.input.parameters={...H.input.parameters,docs:{...H.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  play: async ({ canvas, userEvent, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Save' });
    for (const button of buttons) await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(buttons.length);
  },
})`,...H.input.parameters?.docs?.source},description:{story:"Pressing the button calls `onClick`.",...H.input.parameters?.docs?.description}}},U.input.parameters={...U.input.parameters,docs:{...U.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: { disabled: true },
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button')) {
      await expect(button).toBeDisabled();
      await userEvent.click(button);
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
})`,...U.input.parameters?.docs?.source},description:{story:`A disabled button cannot be pressed.`,...U.input.parameters?.docs?.description}}},W.input.parameters={...W.input.parameters,docs:{...W.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: { type: 'submit', children: 'Send' },
})`,...W.input.parameters?.docs?.source},description:{story:"Submits the form it is in. A button is `type='button'` unless told otherwise.",...W.input.parameters?.docs?.description}}},G.input.parameters={...G.input.parameters,docs:{...G.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: { className: 'my-own-class' },
})`,...G.input.parameters?.docs?.source},description:{story:`Your own class is added beside the button's.`,...G.input.parameters?.docs?.description}}},K.input.parameters={...K.input.parameters,docs:{...K.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: { children: 'Save' },
  play: steps([
    { label: 'starts loading', update: { loading: true } },
    { label: 'finishes', update: { loading: false } },
  ]),
})`,...K.input.parameters?.docs?.source},description:{story:`Starting to load opens the spinner's area on a button with no icon, and finishing closes it.`,...K.input.parameters?.docs?.description}}},q.input.parameters={...q.input.parameters,docs:{...q.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  args: { design: 'secondary', icon, children: 'Export' },
  play: steps([
    { label: 'starts loading', update: { loading: true } },
    { label: 'finishes', update: { loading: false } },
  ]),
})`,...q.input.parameters?.docs?.source},description:{story:`Starting to load swaps the icon for the spinner, and finishing swaps it back.`,...q.input.parameters?.docs?.description}}},J.input.parameters={...J.input.parameters,docs:{...J.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['test-only'],
  parameters: {
    each: [
      { design: 'secondary', size: 'large', children: 'Composed' },
      { id: 'save', name: 'intent', value: 'save', title: 'Save changes', 'aria-pressed': 'true' },
      { children: undefined },
      { loading: true, icon, iconPosition: 'end', children: 'Favourite' },
      { loading: true, disabled: true, children: 'Busy' },
    ] satisfies Each<ButtonProps>,
  },
})`,...J.input.parameters?.docs?.source},description:{story:`What the examples above do not show: two settings together, a screen's own attributes, a
button with nothing in it, and loading combined with an icon after the label and with disabled.`,...J.input.parameters?.docs?.description}}}})))()}X();export{J as Combinations,V as Customised,P as Default,F as Designs,U as Disabled,G as ExtraClass,B as FullWidth,R as Loading,H as Pressed,z as Shadow,I as Sizes,q as StartsLoading,K as StartsLoadingWithoutIcon,W as Submit,L as WithIcon,Y as __namedExportsOrder};