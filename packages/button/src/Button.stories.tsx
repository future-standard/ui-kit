import { expect, fn } from 'storybook/test';
import type { Each } from '../../../.storybook/drawStory';
import preview from '../../../.storybook/preview';
import { steps } from '../../../.storybook/recording';
import { Button, type ButtonProps } from './Button';

/** The icon used in the examples. */
const DownloadIcon = () => (
  // biome-ignore lint/a11y/noSvgWithoutTitle: decorative; the button hides its icon from assistive technology itself.
  <svg
    width='16'
    height='16'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
  >
    <path d='M12 3v12' />
    <path d='M7 10l5 5 5-5' />
    <path d='M5 21h14' />
  </svg>
);
const icon = <DownloadIcon />;

/**
 * The button's examples and its tested states. A story is only its settings: Storybook draws it,
 * records what it drew, and writes the code shown under it (see `.storybook/`).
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
    fullWidth: { control: 'boolean' },
    shadow: { control: 'boolean' },
    // An icon is not something a text field can hold: the control switches the example icon on.
    icon: { control: 'boolean', mapping: { true: icon, false: undefined } },
  },
  parameters: {
    // An icon has no useful written form, so the code names it.
    snippet: { props: { icon: '<DownloadIcon />' } },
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
 * An icon sits in an area of its own, set off from the label by a divider: before the label, or
 * after it with `iconPosition='end'`. With no label the button is only the icon, and then it needs
 * `aria-label`: there is no text to read out.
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
 * While loading, the button cannot be pressed and a spinner shows where the icon is. A button with
 * no icon slides an area open for the spinner, before the label or after it.
 */
export const Loading = meta.story({
  args: { loading: true },
  parameters: {
    each: [
      { children: 'Saving…' },
      { iconPosition: 'end', children: 'Saving…' },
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

/** `shadow` lifts the button off the page with a drop shadow, which deepens on hover. */
export const Shadow = meta.story({
  tags: ['!dev'],
  parameters: {
    each: [
      { children: 'Flat' },
      { shadow: true, children: 'Lifted' },
      { design: 'secondary', shadow: true, children: 'Lifted' },
    ] satisfies Each<ButtonProps>,
  },
});

/**
 * `fullWidth` fills the width it is given and starts the label at the start edge, so buttons of
 * equal width line up their labels whatever each label's length.
 */
export const FullWidth = meta.story({
  name: 'Full width',
  tags: ['!dev'],
  args: { design: 'secondary', fullWidth: true },
  parameters: {
    each: [
      { icon, children: 'Export the selected clips' },
      { icon, children: 'Export' },
      { icon, iconPosition: 'end', children: 'Next' },
    ] satisfies Each<ButtonProps>,
  },
});

/**
 * A product changes one button by setting the button's own values (`--_<thing>`) in a layer of its
 * own, declared after the kit's. Here the product's stylesheet makes a button taller and green,
 * whatever its design:
 *
 * ```css
 * @layer component, overrides;
 *
 * @layer overrides {
 *   [data-ui="button"].product-confirm {
 *     --_height: 56px;
 *     --_background-color: var(--green-9);
 *     --_border-color: var(--green-9);
 *     --_text-color: var(--white-1);
 *   }
 * }
 * ```
 *
 * `data-ui="button"` is the button's name for styling and does not change between versions. The
 * hover and active colours are set the same way. To change every button of a design, set the
 * theme's tokens instead (`--button-secondary-background-color`).
 */
export const Customised = meta.story({
  name: 'Customised by a product',
  tags: ['!dev'],
  args: { children: 'Confirm' },
  parameters: {
    each: [
      {},
      { className: 'product-confirm' },
      { className: 'product-confirm', design: 'secondary' },
    ] satisfies Each<ButtonProps>,
  },
});

// ---- Behaviours: kept for the tests, not shown on the docs page --------------------------------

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

/** Starting to load opens the spinner's area on a button with no icon, and finishing closes it. */
export const StartsLoadingWithoutIcon = meta.story({
  tags: ['test-only'],
  args: { children: 'Save' },
  play: steps([
    { label: 'starts loading', update: { loading: true } },
    { label: 'finishes', update: { loading: false } },
  ]),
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
