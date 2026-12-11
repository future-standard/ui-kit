/** @jsxImportSource @future-standard-ui/view */
/**
 * The loading button, with no framework: a button that shows a spinner and cannot be pressed
 * while it is loading.
 *
 * The JSX in this file is not React: it builds a plain description. `LoadingButton.tsx` is the
 * React component. On a page without React, draw the description with `createRoot` from
 * `@future-standard-ui/view/dom`, and draw it again when `loading` changes.
 */
import {
  type ButtonExtras,
  type ButtonOptions,
  describeButton,
} from '@future-standard-ui/button/core';
import { classNames, type ViewChild, type ViewElement } from '@future-standard-ui/view';
import styles from './LoadingButton.module.css';

export type LoadingButtonOptions = ButtonOptions & ButtonExtras;

/** The loading button as a description. `children` is its label. */
export const describeLoadingButton = (
  { loading = false, disabled = false, ...options }: LoadingButtonOptions = {},
  children?: ViewChild
): ViewElement =>
  describeButton(
    {
      ...options,
      disabled: disabled || loading,
      class: classNames(loading && styles.loading, options.class),
    },
    [loading && <span key='spinner' class={styles.spinner} aria-hidden='true' />, children]
  );
