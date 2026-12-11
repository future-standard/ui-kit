/**
 * Every way a button is drawn, as data. Each renderer draws every case and must produce the
 * output recorded in `baselines/button.txt`, so React and plain DOM cannot drift apart.
 */
export type ButtonCase = {
  name: string;
  options?: {
    design?: 'primary' | 'secondary' | 'warning' | 'outline' | 'text-only';
    size?: 'xsmall' | 'small' | 'normal' | 'large';
    iconPosition?: 'start' | 'end';
    loading?: boolean;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
  };
  /** Whether the button has the test icon. */
  icon?: boolean;
  /** The accessible name, for a button with no label. */
  accessibleName?: string;
  /** An extra class from the screen. */
  className?: string;
  /** Extra attributes from the screen. */
  attrs?: Record<string, string>;
  label?: string;
};

/** The test icon: attributes for the `<svg>` and the path it holds. */
export const ICON = {
  svg: { width: '16', height: '16', viewBox: '0 0 16 16', fill: 'currentColor' },
  path: 'M8 1l2 5h5l-4 3 2 6-5-4-5 4 2-6-4-3h5z',
} as const;

export const BUTTON_CASES: ButtonCase[] = [
  { name: 'default', label: 'Save' },
  { name: 'design primary', options: { design: 'primary' }, label: 'Primary' },
  { name: 'design secondary', options: { design: 'secondary' }, label: 'Secondary' },
  { name: 'design warning', options: { design: 'warning' }, label: 'Warning' },
  { name: 'design outline', options: { design: 'outline' }, label: 'Outline' },
  { name: 'design text-only', options: { design: 'text-only' }, label: 'Text only' },
  { name: 'size xsmall', options: { size: 'xsmall' }, label: 'XSmall' },
  { name: 'size small', options: { size: 'small' }, label: 'Small' },
  { name: 'size normal', options: { size: 'normal' }, label: 'Normal' },
  { name: 'size large', options: { size: 'large' }, label: 'Large' },
  { name: 'disabled', options: { disabled: true }, label: 'Disabled' },
  { name: 'submit', options: { type: 'submit' }, label: 'Send' },
  { name: 'composed', options: { design: 'secondary', size: 'large' }, label: 'Composed' },
  { name: 'extra class', className: 'demo-green-lg', label: 'Overridden' },
  {
    name: 'extra attributes',
    attrs: {
      id: 'save',
      name: 'intent',
      value: 'save',
      title: 'Save changes',
      'aria-pressed': 'true',
    },
    label: 'Save',
  },
  { name: 'no content' },
  { name: 'icon and label', icon: true, label: 'Favourite' },
  {
    name: 'icon after the label',
    icon: true,
    options: { iconPosition: 'end' },
    label: 'Favourite',
  },
  { name: 'icon only', icon: true, accessibleName: 'Favourite' },
  { name: 'loading', options: { loading: true }, label: 'Saving' },
  { name: 'loading, with an icon', icon: true, options: { loading: true }, label: 'Favourite' },
  {
    name: 'loading, icon after the label',
    icon: true,
    options: { loading: true, iconPosition: 'end' },
    label: 'Favourite',
  },
  {
    name: 'loading, icon only',
    icon: true,
    options: { loading: true },
    accessibleName: 'Favourite',
  },
  { name: 'loading and disabled', options: { loading: true, disabled: true }, label: 'Busy' },
];
