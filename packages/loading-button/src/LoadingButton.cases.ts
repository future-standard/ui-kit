/**
 * Every way a loading button is drawn, as data. Each renderer draws every case and must produce
 * the output recorded in `baselines/loading-button.txt`.
 */
export type LoadingButtonCase = {
  name: string;
  options?: {
    loading?: boolean;
    disabled?: boolean;
    design?: 'primary' | 'secondary' | 'warning' | 'danger' | 'text-only' | 'outline';
    size?: 'xsmall' | 'small' | 'normal' | 'large';
  };
  className?: string;
  attrs?: Record<string, string>;
  label: string;
};

export const LOADING_BUTTON_CASES: LoadingButtonCase[] = [
  { name: 'idle', label: 'Submit' },
  { name: 'loading', options: { loading: true }, label: 'Submitting...' },
  { name: 'disabled', options: { disabled: true }, label: 'Submit' },
  { name: 'loading and disabled', options: { loading: true, disabled: true }, label: 'Submit' },
  {
    name: 'loading with a design and a size',
    options: { loading: true, design: 'danger', size: 'large' },
    label: 'Deleting...',
  },
  { name: 'extra class, idle', className: 'form-submit', label: 'Submit' },
  {
    name: 'extra class, loading',
    options: { loading: true },
    className: 'form-submit',
    label: 'Submit',
  },
  { name: 'extra attributes', attrs: { id: 'submit', form: 'signup' }, label: 'Submit' },
];
