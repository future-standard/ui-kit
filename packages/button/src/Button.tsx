import { type ComponentPropsWithRef, type ReactNode, useEffect } from 'react';
import styles from './Button.module.css';

export type ButtonDesign = 'primary' | 'secondary' | 'warning' | 'outline' | 'text-only';

export type ButtonSize = 'xsmall' | 'small' | 'normal' | 'large';

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  /** The button's colours, which come from the theme. */
  design?: ButtonDesign;
  /** The button's height, padding, text and icon size. */
  size?: ButtonSize;
  /**
   * An icon, in an area of its own set off from the label by a divider, or on its own when there
   * is no label. An icon-only button needs `aria-label`: there is no text to read out.
   */
  icon?: ReactNode;
  /** Which side of the label the icon, or the spinner while loading, sits on. */
  iconPosition?: 'start' | 'end';
  /**
   * Busy: the button cannot be pressed, and a spinner takes the icon's place. A button with no
   * icon slides an area open for the spinner.
   */
  loading?: boolean;
  /** Fill the width given, with the label at the start, so stacked buttons line up their labels. */
  fullWidth?: boolean;
  /** A drop shadow that lifts the button off the page. */
  shadow?: boolean;
};

const isShown = (content: ReactNode): boolean =>
  content !== undefined && content !== null && content !== false && content !== '';

/** Written as bundlers expect, so they replace it; a page with no bundler has no `process`. */
declare const process: { env: { NODE_ENV?: string } };
const inProduction = (): boolean => {
  try {
    return process.env.NODE_ENV === 'production';
  } catch {
    return false;
  }
};

/**
 * A button: a label, an icon, or both, in any design and size, and any of those while loading.
 * Its colours come from the theme by `design` and its dimensions by `size`. Every native button
 * prop (`onClick`, `className`, `ref`, `aria-*`) passes through to the element.
 *
 * Ported from the V3 kit's `Button`, `ButtonWithIcon` and `ButtonWithLoading`, which it replaces.
 */
export const Button = ({
  design = 'primary',
  size = 'normal',
  type = 'button',
  icon,
  iconPosition = 'start',
  loading = false,
  fullWidth = false,
  shadow = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) => {
  const hasLabel = isShown(children);
  const hasIcon = isShown(icon);
  const iconOnly = hasIcon && !hasLabel;
  const named = Boolean(props['aria-label'] || props['aria-labelledby']);

  useEffect(() => {
    if (iconOnly && !named && !inProduction()) {
      console.warn(
        'Button: an icon-only button needs aria-label or aria-labelledby; there is no text to read out.'
      );
    }
  }, [iconOnly, named]);

  return (
    <button
      type={type}
      // Stable, un-hashed hook for targeted consumer overrides.
      data-ui='button'
      // Theme-driven design — selected in the theme package via [data-design].
      data-design={design}
      data-size={size}
      data-icon-position={iconPosition}
      // Booleans as presence attributes (omitted when false).
      data-icon={hasIcon ? 'true' : undefined}
      data-icon-only={iconOnly ? 'true' : undefined}
      data-loading={loading ? 'true' : undefined}
      data-full-width={fullWidth ? 'true' : undefined}
      data-shadow={shadow ? 'true' : undefined}
      aria-busy={loading ? true : undefined}
      className={[styles.button, className].filter(Boolean).join(' ')}
      disabled={Boolean(disabled || loading)}
      {...props}
    >
      {hasLabel && (
        <span data-ui='button-label' className={styles.label}>
          {children}
        </span>
      )}
      {/* The icon's area, which is also where the spinner shows while loading. With no icon it is
          folded away, and slides open while loading. */}
      <span data-ui='button-area' className={styles.area} aria-hidden='true'>
        {hasIcon && (
          <span data-ui='button-icon' className={styles.icon}>
            {icon}
          </span>
        )}
        <span data-ui='button-busy' className={styles.busy}>
          {/* A track and an arc that turns and changes length, as the V3 kit's spinner. */}
          <svg
            data-ui='button-spinner'
            className={styles.spinner}
            viewBox='0 0 16 16'
            aria-hidden='true'
          >
            <circle className={styles.track} cx='8' cy='8' r='6.5' />
            <circle className={styles.arc} cx='8' cy='8' r='6.5' pathLength='100' />
          </svg>
        </span>
      </span>
    </button>
  );
};
