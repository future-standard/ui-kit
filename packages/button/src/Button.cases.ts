/**
 * Every way a button is drawn, as data. Each renderer draws every case and must produce the
 * output recorded in `baselines/button.txt`, so React and plain DOM cannot drift apart.
 */
export type ButtonCase = {
  name: string;
  options?: {
    design?: 'primary' | 'secondary' | 'warning' | 'danger' | 'text-only' | 'outline';
    size?: 'xsmall' | 'small' | 'normal' | 'large';
    shadow?: boolean;
    noPadding?: boolean;
    loading?: boolean;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
  };
  /** An extra class from the screen. */
  className?: string;
  /** Extra attributes from the screen. */
  attrs?: Record<string, string>;
  label?: string;
};

export const BUTTON_CASES: ButtonCase[] = [
  { name: 'default', label: 'Save' },
  { name: 'design primary', options: { design: 'primary' }, label: 'Primary' },
  { name: 'design secondary', options: { design: 'secondary' }, label: 'Secondary' },
  { name: 'design warning', options: { design: 'warning' }, label: 'Warning' },
  { name: 'design danger', options: { design: 'danger' }, label: 'Danger' },
  { name: 'design outline', options: { design: 'outline' }, label: 'Outline' },
  { name: 'design text-only', options: { design: 'text-only' }, label: 'Text only' },
  { name: 'size xsmall', options: { size: 'xsmall' }, label: 'XSmall' },
  { name: 'size small', options: { size: 'small' }, label: 'Small' },
  { name: 'size normal', options: { size: 'normal' }, label: 'Normal' },
  { name: 'size large', options: { size: 'large' }, label: 'Large' },
  { name: 'shadow', options: { shadow: true }, label: 'Shadow' },
  { name: 'no padding', options: { noPadding: true }, label: 'Tight' },
  { name: 'loading', options: { loading: true }, label: 'Loading' },
  { name: 'disabled', options: { disabled: true }, label: 'Disabled' },
  { name: 'loading and disabled', options: { loading: true, disabled: true }, label: 'Busy' },
  { name: 'submit', options: { type: 'submit' }, label: 'Send' },
  {
    name: 'composed',
    options: { design: 'secondary', size: 'large', shadow: true },
    label: 'Composed',
  },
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
];
