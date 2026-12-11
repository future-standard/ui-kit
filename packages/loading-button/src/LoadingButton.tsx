/**
 * The loading button as a React component: the framework-free description in `describe.tsx`,
 * drawn by React, with your props layered on the element.
 */
import type { ButtonProps } from '@future-standard-ui/button';
import { splitButtonOptions } from '@future-standard-ui/button/core';
import { foreign } from '@future-standard-ui/view';
import { renderView } from '@future-standard-ui/view/react';
import { describeLoadingButton } from './describe';

/** A button's props. `loading` shows the spinner and stops the button being pressed. */
export type LoadingButtonProps = ButtonProps;

/**
 * A button for an action that takes a moment. While `loading` it shows a spinner and cannot be
 * pressed; otherwise it is an ordinary button.
 */
export const LoadingButton = ({ children, ...props }: LoadingButtonProps) => {
  const { options, rest } = splitButtonOptions(props);
  return renderView(describeLoadingButton(options, foreign(children)), rest);
};
