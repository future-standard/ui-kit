import { h } from '@future-standard-ui/view';
import { renderView } from '@future-standard-ui/view/react';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { steps } from '../../../.storybook/recording';
import type { Each, PlainSpec } from '../../../.storybook/renderers';
import { Button, type ButtonProps } from './Button';
import { describeButton, splitButtonOptions } from './describe';

/**
 * The icon used in the examples, written once as a description. The framework-free examples use
 * it as it is; the React examples are given the same icon as a React element.
 */
const download = h(
  'svg',
  {
    attrs: {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
  },
  h('path', { attrs: { d: 'M12 3v12' } }),
  h('path', { attrs: { d: 'M7 10l5 5 5-5' } }),
  h('path', { attrs: { d: 'M5 21h14' } })
);
const icon = renderView(download);

/**
 * The button's examples and its tested states. A story is only its settings: Storybook draws it
 * with React and with no framework, compares the two, and writes the code shown under it
 * (see `.storybook/`).
 *
 * The sidebar lists the button's Docs page, `Default` (where the controls change every setting)
 * and one story per feature that changes what the button is made of: an icon, loading. Designs
 * and sizes are only values of a setting, so a control covers them; they are tagged `!dev`,
 * which keeps them on the Docs page and out of the sidebar. Stories tagged `test-only` are
 * behaviours kept for the tests.
 */
const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
  argTypes: {
    design: {
      control: 'select',
      options: ['primary', 'secondary', 'warning', 'outline', 'text-only'],
    },
    size: { control: 'select', options: ['xsmall', 'small', 'normal', 'large'] },
    iconPosition: { control: 'inline-radio', options: ['start', 'end'] },
    // An icon is not something a text field can hold: the control switches the example icon on.
    icon: { control: 'boolean', mapping: { true: icon, false: undefined } },
  },
  parameters: {
    // The same button with no framework, from the same settings.
    plain: {
      name: 'describeButton',
      describe: describeButton,
      from: ({ children, className, onClick, icon: shown, 'aria-label': label, ...props }) => {
        // What is left after the button's own options are a screen's native attributes.
        const { options, rest } = splitButtonOptions(props);
        return [
          {
            ...options,
            icon: shown ? download : undefined,
            label,
            class: className,
            onClick: onClick as (() => void) | undefined,
            attrs: rest as Record<string, string>,
          },
          children,
        ];
      },
    } satisfies PlainSpec<ButtonProps>,
    // An icon has no useful written form, so the code names it.
    snippet: { react: { icon: '<DownloadIcon />' }, plain: { icon: 'downloadIcon' } },
  },
});

/** The button as it comes: the primary design at the normal size. */
export const Default = meta.story({});

/** The design sets the button's colours, which come from the theme. */
export const Designs = meta.story({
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
});

/** Four sizes. `normal` is the default. */
export const Sizes = meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { size: 'xsmall', children: 'XSmall' },
      { size: 'small', children: 'Small' },
      { size: 'normal', children: 'Normal' },
      { size: 'large', children: 'Large' },
    ] satisfies Each<ButtonProps>,
  },
});

/**
 * An icon sits before the label, or after it with `iconPosition='end'`. With no label the button
 * is only the icon, and then it needs `aria-label`: there is no text to read out.
 */
export const WithIcon = meta.story({
  name: 'With an icon',
  args: { design: 'secondary' },
  parameters: {
    each: [
      { icon, children: 'Export' },
      { icon, iconPosition: 'end', children: 'Export' },
      { icon, children: undefined, 'aria-label': 'Export' },
    ] satisfies Each<ButtonProps>,
  },
});

/**
 * While loading, a spinner takes the icon's place and the button cannot be pressed. A button
 * with no icon gains the spinner before its label.
 */
export const Loading = meta.story({
  args: { loading: true },
  parameters: {
    each: [
      { children: 'Saving…' },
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
});

// ---- Behaviours: tested in both forms, not shown on the docs page -------------------------------

/** Pressing the button calls `onClick`. */
export const Pressed = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, userEvent, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Save' });
    for (const button of buttons) await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(buttons.length);
  },
});

/** A disabled button cannot be pressed. */
export const Disabled = meta.story({
  tags: ['test-only'],
  args: { disabled: true },
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button')) {
      await expect(button).toBeDisabled();
      await userEvent.click(button);
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

/** Submits the form it is in. A button is `type='button'` unless told otherwise. */
export const Submit = meta.story({
  tags: ['test-only'],
  args: { type: 'submit', children: 'Send' },
});

/** Your own class is added beside the button's. */
export const ExtraClass = meta.story({
  tags: ['test-only'],
  args: { className: 'my-own-class' },
});

/** Starting to load swaps the icon for the spinner, and finishing swaps it back. */
export const StartsLoading = meta.story({
  tags: ['test-only'],
  args: { design: 'secondary', icon, children: 'Export' },
  play: steps([
    { label: 'starts loading', update: { loading: true } },
    { label: 'finishes', update: { loading: false } },
  ]),
});

/**
 * What the examples above do not show: two settings together, a screen's own attributes, a
 * button with nothing in it, and loading combined with an icon after the label and with disabled.
 */
export const Combinations = meta.story({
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
});
