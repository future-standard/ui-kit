import { Button, type ButtonProps } from '@future-standard-ui/button';
import { describeButton, splitButtonOptions } from '@future-standard-ui/button/core';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import type { PlainSpec } from '../../../.storybook/renderers';
import { describeLoadingButton } from './describe';
import { LoadingButton } from './LoadingButton';

/**
 * Every state of the loading button, one story each. A story is only its settings: Storybook
 * draws it with React and with no framework, compares the two, and writes the code shown beside
 * it (see `.storybook/`).
 */
const meta = preview.meta({
  title: 'Components/LoadingButton',
  component: LoadingButton,
  args: { children: 'Submit', onClick: fn() },
  parameters: {
    kit: { styles: ['@future-standard-ui/button/styles.css'] },
    // The same loading button with no framework, from the same settings.
    plain: {
      name: 'describeLoadingButton',
      describe: describeLoadingButton,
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

/** Not loading: an ordinary button that can be pressed. */
export const Idle = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Submit' });
    for (const button of buttons) await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(buttons.length);
  },
});

/** Loading: a spinner appears and the button cannot be pressed. */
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

/** Any design and size of the button can be loading. */
export const LoadingDanger = meta.story({
  args: { loading: true, design: 'danger', size: 'large', children: 'Deleting…' },
});

/** The usual pair at the foot of a form: a way out, and the action that takes a moment. */
export const WithCancel = meta.story({
  tags: ['composition'],
  args: { loading: true, children: 'Saving…' },
  render: (args) => (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button design='outline'>Cancel</Button>
      <LoadingButton {...args} />
    </div>
  ),
  parameters: {
    plain: {
      name: 'describeLoadingButton',
      describe: describeLoadingButton,
      from: () => [{}],
      view: ({ children, onClick, ...props }: ButtonProps) => ({
        tag: 'div',
        style: { display: 'flex', gap: '8px' },
        children: [
          describeButton({ design: 'outline' }, 'Cancel'),
          describeLoadingButton(
            { ...splitButtonOptions(props).options, onClick: onClick as (() => void) | undefined },
            children as string
          ),
        ],
      }),
    } satisfies PlainSpec<ButtonProps>,
    snippet: {
      code: {
        react: [
          "<Button design='outline' onClick={cancel}>Cancel</Button>",
          "<LoadingButton loading={saving} onClick={save}>{saving ? 'Saving…' : 'Save'}</LoadingButton>",
        ].join('\n'),
        plain: [
          'const actions = createRoot(element);',
          'const draw = () =>',
          '  actions.render([',
          "    describeButton({ design: 'outline', onClick: cancel }, 'Cancel'),",
          "    describeLoadingButton({ loading: saving, onClick: save }, saving ? 'Saving…' : 'Save'),",
          '  ]);',
          'draw(); // and again whenever `saving` changes',
        ].join('\n'),
      },
    },
  },
});
