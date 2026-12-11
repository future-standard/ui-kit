/**
 * The icon button, with no framework: a button whose only content is an icon.
 *
 * `IconButton.tsx` is the React component. On a page without React, draw the description with
 * `createRoot` from `@future-standard-ui/view/dom`.
 */
import {
  type ButtonExtras,
  type ButtonOptions,
  describeButton,
} from '@future-standard-ui/button/core';
import { classNames, type ViewChild, type ViewElement } from '@future-standard-ui/view';
import styles from './IconButton.module.css';

export type IconButtonOptions = ButtonOptions &
  ButtonExtras & {
    /** The accessible name. Required: an icon button has no text to read out. */
    label: string;
  };

/** The icon button as a description. `icon` is its content. */
export const describeIconButton = (
  { label, ...options }: IconButtonOptions,
  icon: ViewChild
): ViewElement =>
  describeButton(
    {
      ...options,
      class: classNames(styles.iconButton, options.class),
      attrs: { ...options.attrs, 'aria-label': label },
    },
    icon
  );
