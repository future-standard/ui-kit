/**
 * Every way an icon button is drawn, as data. Each renderer draws every case and must produce the
 * output recorded in `baselines/icon-button.txt`.
 */
export type IconButtonCase = {
  name: string;
  /** The accessible name: an icon button has no text. */
  label: string;
  options?: {
    design?: 'primary' | 'secondary' | 'warning' | 'danger' | 'text-only' | 'outline';
    size?: 'xsmall' | 'small' | 'normal' | 'large';
    shadow?: boolean;
    disabled?: boolean;
  };
  className?: string;
  attrs?: Record<string, string>;
};

/** The test icon: attributes for the `<svg>` and the path it holds. */
export const ICON = {
  svg: {
    width: '16',
    height: '16',
    viewBox: '0 0 16 16',
    fill: 'currentColor',
  },
  path: 'M8 1l2 5h5l-4 3 2 6-5-4-5 4 2-6-4-3h5z',
} as const;

export const ICON_BUTTON_CASES: IconButtonCase[] = [
  { name: 'default', label: 'Favourite' },
  { name: 'design secondary', label: 'Favourite', options: { design: 'secondary' } },
  { name: 'size small', label: 'Favourite', options: { size: 'small' } },
  { name: 'shadow', label: 'Favourite', options: { shadow: true } },
  { name: 'disabled', label: 'Favourite', options: { disabled: true } },
  { name: 'extra class', label: 'Favourite', className: 'toolbar-item' },
  {
    name: 'extra attributes',
    label: 'Favourite',
    attrs: { id: 'favourite', title: 'Add to favourites' },
  },
];
