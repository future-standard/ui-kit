import { splitButtonOptions } from '@future-standard-ui/button/core';
import { h } from '@future-standard-ui/view';
import { renderView } from '@future-standard-ui/view/react';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { describeIconButton } from './describe';
import { IconButton, type IconButtonProps } from './IconButton';

/**
 * The icon, written once as a description. The framework-free story uses it as it is; the React
 * story is given the same icon as a React element.
 */
const star = h(
  'svg',
  {
    attrs: {
      width: '16',
      height: '16',
      viewBox: '0 0 16 16',
      fill: 'currentColor',
      'aria-hidden': 'true',
    },
  },
  h('path', { attrs: { d: 'M8 1l2 5h5l-4 3 2 6-5-4-5 4 2-6-4-3h5z' } })
);

/**
 * Every state of the icon button. Each story is drawn by React and with no framework, and the two
 * are compared automatically (see `.storybook/both-renderers.tsx`).
 */
const meta = preview.meta({
  title: 'Buttons/IconButton',
  component: IconButton,
  args: { icon: renderView(star), 'aria-label': 'Favourite', onClick: fn() },
  parameters: {
    // The same icon button with no framework, from the same settings.
    describe: ({
      icon: _icon,
      'aria-label': label,
      className,
      onClick,
      ...props
    }: IconButtonProps) =>
      describeIconButton(
        {
          ...splitButtonOptions(props).options,
          label,
          class: className,
          onClick: onClick && (() => (onClick as () => void)()),
        },
        star
      ),
  },
});

/** Found by its accessible name and pressed, in each renderer. */
export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    for (const button of canvas.getAllByRole('button', { name: 'Favourite' })) {
      await userEvent.click(button);
    }
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});

export const Secondary = meta.story({ args: { design: 'secondary' } });
export const Small = meta.story({ args: { size: 'small' } });
export const Shadow = meta.story({ args: { shadow: true } });
export const Disabled = meta.story({ args: { disabled: true } });
export const ExtraClass = meta.story({ args: { className: 'my-own-class' } });
