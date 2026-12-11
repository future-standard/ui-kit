import { splitButtonOptions } from '@future-standard-ui/button/core';
import { h } from '@future-standard-ui/view';
import { renderView } from '@future-standard-ui/view/react';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import type { PlainSpec } from '../../../.storybook/renderers';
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
 * Every state of the icon button, one story each. A story is only its settings: Storybook draws
 * it with React and with no framework, compares the two, and writes the code shown beside it
 * (see `.storybook/`).
 */
const meta = preview.meta({
  title: 'Components/IconButton',
  component: IconButton,
  args: { icon: renderView(star), 'aria-label': 'Favourite', onClick: fn() },
  argTypes: { icon: { control: false } },
  parameters: {
    kit: { styles: ['@future-standard-ui/button/styles.css'] },
    // The same icon button with no framework, from the same settings.
    plain: {
      name: 'describeIconButton',
      describe: describeIconButton,
      from: ({ icon: _icon, 'aria-label': label, className, onClick, ...props }) => [
        {
          ...splitButtonOptions(props).options,
          label,
          class: className,
          onClick: onClick as (() => void) | undefined,
        },
        star,
      ],
    } satisfies PlainSpec<IconButtonProps>,
    // An icon has no useful written form, so the snippets name it.
    snippet: { react: { icon: '<StarIcon />' }, plain: { children: 'starIcon' } },
  },
});

/** Found by its accessible name, which is required: an icon button has no text. */
export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Favourite' });
    for (const button of buttons) await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(buttons.length);
  },
});

export const Secondary = meta.story({ args: { design: 'secondary' } });
export const Small = meta.story({ args: { size: 'small' } });
export const Shadow = meta.story({ args: { shadow: true } });
export const Disabled = meta.story({ args: { disabled: true } });
