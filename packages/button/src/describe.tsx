/** @jsxImportSource @future-standard-ui/view */
/**
 * The button, with no framework.
 *
 * The JSX in this file is not React: it builds a plain description of the button (which element,
 * which attributes), and a renderer draws it. `Button.tsx` is the React component. On a page
 * without React, draw the description with `createRoot` from `@future-standard-ui/view/dom`.
 */
import {
  classNames,
  type ViewAttributes,
  type ViewChild,
  type ViewElement,
  type ViewHandler,
} from '@future-standard-ui/view';
import styles from './Button.module.css';

export type ButtonDesign = 'primary' | 'secondary' | 'warning' | 'danger' | 'text-only' | 'outline';

export type ButtonSize = 'xsmall' | 'small' | 'normal' | 'large';

/** What a button can be told, whichever renderer draws it. */
export type ButtonOptions = {
  /** Theme design driven by the central theme via `data-design`. */
  design?: ButtonDesign;
  /** Size scale owned by the component via `data-size`. */
  size?: ButtonSize;
  /** Adds the elevated drop/inner shadow treatment. */
  shadow?: boolean;
  /** Removes horizontal padding (e.g. icon-only). */
  noPadding?: boolean;
  /** Marks the button busy; also disables it. */
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
};

/**
 * What a page without React adds to the options. A React screen passes these as ordinary props
 * instead (`onClick`, `className`, `aria-label`, …).
 */
export type ButtonExtras = {
  /** Called when the button is pressed. */
  onClick?: ViewHandler;
  /** An extra class of your own. */
  class?: string;
  /** Any other attribute: `id`, `name`, `value`, `title`, `aria-*`, `data-*`. */
  attrs?: ViewAttributes;
  /** Identity among siblings, for buttons in a list that are added, removed or reordered. */
  key?: string;
};

/** The button as a description. `children` is its content: text, an icon, or both. */
export const describeButton = (
  options: ButtonOptions & ButtonExtras = {},
  children?: ViewChild
): ViewElement => {
  const { design = 'primary', size = 'normal', type = 'button' } = options;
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
      data-shadow={options.shadow ? 'true' : undefined}
      data-no-padding={options.noPadding ? 'true' : undefined}
      data-loading={options.loading ? 'true' : undefined}
      class={classNames(styles.button, options.class)}
      disabled={Boolean(options.disabled || options.loading)}
      onClick={options.onClick}
    >
      {children}
    </button>
  );
};

const OPTION_NAMES: readonly string[] = [
  'design',
  'size',
  'shadow',
  'noPadding',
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
