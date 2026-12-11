import { Button, type ButtonProps } from '@future-standard-ui/button';
import { describeButton, splitButtonOptions } from '@future-standard-ui/button/core';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import type { Each, PlainSpec } from '../../../.storybook/renderers';
import { describeLoadingButton } from './describe';
import { LoadingButton } from './LoadingButton';

/**
 * The loading button's examples and its tested states. A story is only its settings: Storybook
 * draws it with React and with no framework, compares the two, and writes the code shown under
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

/** Not loading, it is an ordinary button and can be pressed. */
export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Submit' });
    for (const button of buttons) await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(buttons.length);
  },
});

/**
 * While loading it shows a spinner and cannot be pressed. It takes every design and size of the
 * button.
 */
export const Loading = meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { loading: true, children: 'Submitting…' },
      { loading: true, design: 'danger', children: 'Deleting…' },
      { loading: true, design: 'outline', size: 'small', children: 'Saving…' },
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

/** The usual pair at the foot of a form: a way out, and the action that takes a moment. */
export const WithCancel = meta.story({
  tags: ['composition', '!dev'],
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

// ---- Behaviours: tested in both forms, not shown on the docs page -------------------------------

/** A disabled loading button is disabled whether or not it is loading. */
export const Disabled = meta.story({ tags: ['!dev', '!autodocs'], args: { disabled: true } });
