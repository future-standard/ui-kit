// url=https://www.figma.com/design/vQuMH0DtHatIYqkv5A4BVO/UI-Kit--v4-AIN-?node-id=336-918
// source=packages/button/src/Button.tsx
// component=Button
/*
 * Code Connect: the code Dev Mode shows for the Button in the UI Kit (v4 AIN) library. Published
 * with `pnpm figma:connect` (docs/components/button/README.md, "In Figma").
 *
 * Figma → code: Theme is `design` (Danger is `warning`); State Disabled and Loading are `disabled`
 * and `loading`; Shadow is `shadow`; Icon with Swap icon is `icon`; a loading button's spinner on
 * the right is `iconPosition="end"`; Label is the children. Not mapped, because they are not props:
 * Hover, Active and the focus ring (the browser's states), and the size, which in Figma is the
 * Button Sizes variable mode, not a component property that Code Connect can read.
 */
import figma from 'figma';

const instance = figma.selectedInstance;

const label = instance.getString('Label');
const design = instance.getEnum('Theme', {
  Primary: 'primary',
  Secondary: 'secondary',
  Danger: 'warning',
  'Text Only': 'text-only',
  Outline: 'outline',
});
const state = instance.getEnum('State', {
  Default: 'default',
  Hover: 'default',
  Active: 'default',
  Disabled: 'disabled',
  Loading: 'loading',
});
const shadow = instance.getEnum('Shadow', { True: true, False: false });
const loading = state === 'loading';
const spinnerAtEnd =
  loading && instance.getBoolean('Loader (Right)') && !instance.getBoolean('Loader (Left)');

// The icon a designer swapped in, drawn by its own Code Connect. Icons are not mapped yet (which
// icon set the kit uses is still to decide), and until one is, the snippet leaves the icon out
// rather than show Figma's placeholder for an unmapped instance. A mapped icon shows up here with
// no change to this file.
const icon = instance.getBoolean('Icon') ? instance.getInstanceSwap('Swap icon') : null;
let iconCode: figma.ResultSection[] | undefined;
if (icon && icon.type === 'INSTANCE' && icon.hasCodeConnect()) {
  iconCode = icon.executeTemplate().example;
}

export default {
  example: figma.code`<Button${design === 'primary' ? '' : figma.code` design="${design}"`}${
    iconCode ? figma.code` icon={${iconCode}}` : ''
  }${spinnerAtEnd ? ' iconPosition="end"' : ''}${loading ? ' loading' : ''}${
    state === 'disabled' ? ' disabled' : ''
  }${shadow ? ' shadow' : ''}>${label}</Button>`,
  imports: ["import { Button } from '@future-standard-ui/button';"],
  id: 'button',
  metadata: { nestable: true },
};
