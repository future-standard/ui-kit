import type { ButtonProps } from '@future-standard-ui/button';
import { splitButtonOptions } from '@future-standard-ui/button/core';
import { toViewChild } from '@future-standard-ui/view';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { describeLoadingButton } from './describe';
import { LoadingButton } from './LoadingButton';

/**
 * Every state of the loading button. Each story is drawn by React and with no framework, and the
 * two are compared automatically (see `.storybook/both-renderers.tsx`).
 */
const meta = preview.meta({
  title: 'Buttons/LoadingButton',
  component: LoadingButton,
  args: { children: 'Submit', onClick: fn() },
  parameters: {
    // The same loading button with no framework, from the same settings.
    describe: ({ children, className, onClick, ...props }: ButtonProps) =>
      describeLoadingButton(
        {
          ...splitButtonOptions(props).options,
          class: className,
          onClick: onClick && (() => (onClick as () => void)()),
        },
        toViewChild(children)
      ),
  },
});

/** Not loading: an ordinary button that can be pressed, in each renderer. */
export const Idle = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button', { name: 'Submit' })) {
      await userEvent.click(button);
    }
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});

/** Loading: a spinner appears and the button cannot be pressed, in either renderer. */
export const Loading = meta.story({
  args: { loading: true, children: 'Submitting…' },
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button', { name: 'Submitting…' })) {
      await expect(button).toBeDisabled();
      await userEvent.click(button);
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
export const LoadingDanger = meta.story({
  args: { loading: true, design: 'danger', size: 'large', children: 'Deleting…' },
});
export const ExtraClass = meta.story({ args: { className: 'my-own-class' } });
