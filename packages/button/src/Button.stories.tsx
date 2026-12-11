import { toViewChild } from '@future-standard-ui/view';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Button, type ButtonProps } from './Button';
import { describeButton, splitButtonOptions } from './describe';

/**
 * Every state of the button. Each story is drawn by React and with no framework, and the two are
 * compared automatically (see `.storybook/both-renderers.tsx`).
 */
const meta = preview.meta({
  title: 'Buttons/Button',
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
    describe: ({ children, className, onClick, ...props }: ButtonProps) =>
      describeButton(
        {
          ...splitButtonOptions(props).options,
          class: className,
          onClick: onClick && (() => (onClick as () => void)()),
        },
        toViewChild(children)
      ),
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

export const Shadow = meta.story({ args: { shadow: true } });
export const NoPadding = meta.story({ args: { noPadding: true } });
export const Submit = meta.story({ args: { type: 'submit', children: 'Send' } });
export const ExtraClass = meta.story({ args: { className: 'my-own-class' } });

/** Pressing the button calls `onClick` once, in each renderer. */
export const Pressed = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button', { name: 'Save' })) {
      await userEvent.click(button);
    }
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});

/** A disabled button cannot be pressed, in either renderer. */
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

/** A loading button is busy: it cannot be pressed either. */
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
