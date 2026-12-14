import type { ComponentPropsWithRef, ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonDesign = 'primary' | 'secondary' | 'warning' | 'outline' | 'text-only';

export type ButtonSize = 'xsmall' | 'small' | 'normal' | 'large';

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  /** The button's colours, which come from the theme. */
  design?: ButtonDesign;
  /** The button's height, padding and text size. */
  size?: ButtonSize;
  /**
   * An icon, shown beside the label or on its own when there is no label. An icon-only button
   * needs `aria-label`: there is no text to read out.
   */
  icon?: ReactNode;
  /** Which side of the label the icon sits on. */
  iconPosition?: 'start' | 'end';
  /** Busy: a spinner takes the icon's place and the button cannot be pressed. */
  loading?: boolean;
};

const isShown = (content: ReactNode): boolean =>
  content !== undefined && content !== null && content !== false && content !== '';

/**
 * A button: a label, an icon, or both. Its colours come from the theme by `design` and its
 * dimensions by `size`; while `loading` it shows a spinner and cannot be pressed. Every native
 * button prop (`onClick`, `className`, `ref`, `aria-*`) passes through to the element.
 */
export const Button = ({
  design = 'primary',
  size = 'normal',
  type = 'button',
  icon,
  iconPosition = 'start',
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) => {
  // The spinner takes the icon's place, so a button does not change shape when it starts loading.
  const adornment = loading ? (
    <span className={styles.adornment} aria-hidden='true'>
      <span className={styles.spinner} />
    </span>
  ) : isShown(icon) ? (
    <span className={styles.adornment} aria-hidden='true'>
      {icon}
    </span>
  ) : null;

  return (
    <button
      type={type}
      // Stable, un-hashed hook for targeted consumer overrides.
      data-ui='button'
      // Theme-driven design — selected in the theme package via [data-design].
      data-design={design}
      // Component-owned size scale.
      data-size={size}
      // Booleans as presence attributes (omitted when false).
      data-loading={loading ? 'true' : undefined}
      data-icon-only={adornment && !isShown(children) ? 'true' : undefined}
      className={[styles.button, className].filter(Boolean).join(' ')}
      disabled={Boolean(disabled || loading)}
      {...props}
    >
      {iconPosition === 'start' && adornment}
      {children}
      {iconPosition === 'end' && adornment}
    </button>
  );
};
