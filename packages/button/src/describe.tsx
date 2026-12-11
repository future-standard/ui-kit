/** @jsxImportSource @future-standard-ui/view */
/**
 * The button, with no framework.
 *
 * The JSX in this file is not React: it builds a plain description of the button (which element,
 * which attributes), and a renderer draws it. `Button.tsx` is the React component. On a page
 * without React, draw the description with `createRoot` from `@future-standard-ui/view/dom`.
 *
 * One button covers what used to be three components: a label, a label with an icon, an icon on
 * its own, and any of those while loading.
 */
import {
  classNames,
  type ViewAttributes,
  type ViewChild,
  type ViewElement,
  type ViewHandler,
} from '@future-standard-ui/view';
import styles from './Button.module.css';

export type ButtonDesign = 'primary' | 'secondary' | 'warning' | 'outline' | 'text-only';

export type ButtonSize = 'xsmall' | 'small' | 'normal' | 'large';

/** What a button can be told, whichever renderer draws it. */
export type ButtonOptions = {
  /** The button's colours, which come from the theme. */
  design?: ButtonDesign;
  /** The button's height, padding and text size. */
  size?: ButtonSize;
  /** Which side of the label the icon sits on. */
  iconPosition?: 'start' | 'end';
  /** Busy: a spinner takes the icon's place and the button cannot be pressed. */
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
};

/**
 * What a page without React adds to the options. A React screen passes these as ordinary props
 * instead (`icon`, `onClick`, `className`, `aria-label`, …).
 */
export type ButtonExtras = {
  /** An icon, shown beside the label or on its own when there is no label. */
  icon?: ViewChild;
  /** The accessible name. Needed when the button is only an icon: there is no text to read out. */
  label?: string;
  /** Called when the button is pressed. */
  onClick?: ViewHandler;
  /** An extra class of your own. */
  class?: string;
  /** Any other attribute: `id`, `name`, `value`, `title`, `aria-*`, `data-*`. */
  attrs?: ViewAttributes;
  /** Identity among siblings, for buttons in a list that are added, removed or reordered. */
  key?: string;
};

const isShown = (content: ViewChild): boolean =>
  content !== undefined && content !== null && content !== false && content !== '';

/** The button as a description. `children` is its label. */
export const describeButton = (
  options: ButtonOptions & ButtonExtras = {},
  children?: ViewChild
): ViewElement => {
  const { design = 'primary', size = 'normal', type = 'button', iconPosition = 'start' } = options;
  const hasLabel = isShown(children);
  // The spinner takes the icon's place, so a button does not change shape when it starts loading.
  const adornment = options.loading ? (
    <span key='adornment' class={styles.adornment} aria-hidden='true'>
      <span class={styles.spinner} />
    </span>
  ) : isShown(options.icon) ? (
    <span key='adornment' class={styles.adornment} aria-hidden='true'>
      {options.icon}
    </span>
  ) : null;

  return (
    <button
      key={options.key}
      {...options.attrs}
      type={type}
      // Stable, un-hashed hook for targeted consumer overrides.
      data-ui='button'
      // Theme-driven design — selected in the theme package via [data-design].
      data-design={design}
      // Component-owned size scale.
      data-size={size}
      // Booleans as presence attributes (omitted when false).
      data-loading={options.loading ? 'true' : undefined}
      data-icon-only={adornment && !hasLabel ? 'true' : undefined}
      aria-label={options.label}
      class={classNames(styles.button, options.class)}
      disabled={Boolean(options.disabled || options.loading)}
      onClick={options.onClick}
    >
      {iconPosition === 'start' && adornment}
      {children}
      {iconPosition === 'end' && adornment}
    </button>
  );
};

const OPTION_NAMES: readonly string[] = [
  'design',
  'size',
  'iconPosition',
  'loading',
  'disabled',
  'type',
] satisfies (keyof ButtonOptions)[];

/**
 * Separate a props object into the button's own options and everything else. A renderer hands the
 * options to `describeButton` and passes the rest (the element's native props) straight through.
 */
export const splitButtonOptions = <T extends ButtonOptions>(
  props: T
): { options: ButtonOptions; rest: Omit<T, keyof ButtonOptions> } => {
  const options: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props)) {
    (OPTION_NAMES.includes(name) ? options : rest)[name] = value;
  }
  return { options: options as ButtonOptions, rest: rest as Omit<T, keyof ButtonOptions> };
};
