import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import type { PlainSpec } from '../../../.storybook/renderers';
import { Button, type ButtonProps } from './Button';
import { describeButton, splitButtonOptions } from './describe';

/**
 * Every state of the button, one story each. A story is only its settings: Storybook draws it
 * with React and with no framework, compares the two, and writes the code shown beside it
 * (see `.storybook/`).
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

export const Primary = meta.story({ args: { design: 'primary' } });
export const Secondary = meta.story({ args: { design: 'secondary' } });
export const Warning = meta.story({ args: { design: 'warning', children: 'Archive' } });
export const Danger = meta.story({ args: { design: 'danger', children: 'Delete' } });
export const Outline = meta.story({ args: { design: 'outline', children: 'Cancel' } });
export const TextOnly = meta.story({ args: { design: 'text-only', children: 'Skip' } });

export const XSmall = meta.story({ args: { size: 'xsmall' } });
export const Small = meta.story({ args: { size: 'small' } });
export const Large = meta.story({ args: { size: 'large' } });

/** The raised treatment. */
export const Shadow = meta.story({ args: { shadow: true } });
/** No horizontal padding, for a button that is only as wide as its content. */
export const NoPadding = meta.story({ args: { noPadding: true } });
/** Submits the form it is in. A button is `type='button'` unless told otherwise. */
export const Submit = meta.story({ args: { type: 'submit', children: 'Send' } });

/** Pressing the button calls `onClick`. */
export const Pressed = meta.story({
  parameters: { snippet: { react: { onClick: 'save' }, plain: { onClick: 'save' } } },
  play: async ({ canvas, userEvent, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Save' });
    for (const button of buttons) await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(buttons.length);
  },
});

/** A disabled button cannot be pressed. */
export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button', { name: 'Save' })) {
      await expect(button).toBeDisabled();
      await userEvent.click(button);
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

/** A loading button is busy, so it cannot be pressed either. */
export const Loading = meta.story({
  args: { loading: true },
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button', { name: 'Save' })) {
      await expect(button).toBeDisabled();
      await userEvent.click(button);
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

/** Your own class is added beside the button's. */
export const ExtraClass = meta.story({ args: { className: 'my-own-class' } });
