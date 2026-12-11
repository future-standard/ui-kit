import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import type { Each, PlainSpec } from '../../../.storybook/renderers';
import { Button, type ButtonProps } from './Button';
import { describeButton, splitButtonOptions } from './describe';

/**
 * The button's examples and its tested states. A story is only its settings: Storybook draws it
 * with React and with no framework, compares the two, and writes the code shown under it
 * (see `.storybook/`).
 *
 * In the sidebar the button is its Docs page and `Default`, where the controls change every
 * setting. The Docs page shows one example per thing that varies (designs, sizes, states,
 * options), each with every value side by side: those stories are tagged `!dev`, which keeps
 * them out of the sidebar. Stories also tagged `!autodocs` are behaviours kept for the tests.
 */
const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
  argTypes: {
    design: {
      control: 'select',
      options: ['primary', 'secondary', 'warning', 'danger', 'outline', 'text-only'],
    },
    size: { control: 'select', options: ['xsmall', 'small', 'normal', 'large'] },
  },
  parameters: {
    // The same button with no framework, from the same settings.
    plain: {
      name: 'describeButton',
      describe: describeButton,
      from: ({ children, className, onClick, ...props }) => [
        {
          ...splitButtonOptions(props).options,
          class: className,
          onClick: onClick as (() => void) | undefined,
        },
        children,
      ],
    } satisfies PlainSpec<ButtonProps>,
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
      { design: 'danger', children: 'Danger' },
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

/** A disabled button cannot be pressed. Neither can a loading one: it is busy. */
export const States = meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { disabled: true, children: 'Disabled' },
      { loading: true, children: 'Loading' },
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

/** `shadow` raises the button. `noPadding` makes it only as wide as its content. */
export const Options = meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { shadow: true, children: 'Shadow' },
      { noPadding: true, children: 'No padding' },
    ] satisfies Each<ButtonProps>,
  },
});

// ---- Behaviours: tested in both forms, not shown on the docs page -------------------------------

/** Pressing the button calls `onClick`. */
export const Pressed = meta.story({
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Save' });
    for (const button of buttons) await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(buttons.length);
  },
});

/** Submits the form it is in. A button is `type='button'` unless told otherwise. */
export const Submit = meta.story({
  tags: ['!dev', '!autodocs'],
  args: { type: 'submit', children: 'Send' },
});

/** Your own class is added beside the button's. */
export const ExtraClass = meta.story({
  tags: ['!dev', '!autodocs'],
  args: { className: 'my-own-class' },
});
