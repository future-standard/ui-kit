/**
 * The button as a React component.
 *
 * It holds no markup of its own. It draws the framework-free description in `describe.tsx` and
 * layers your props on the element (`className`, `onClick`, `ref`, `aria-*`, …), so the React
 * button and the plain-DOM button cannot differ.
 */
import { foreign } from '@future-standard-ui/view';
import { renderView } from '@future-standard-ui/view/react';
import type { ComponentPropsWithRef } from 'react';
import { type ButtonOptions, describeButton, splitButtonOptions } from './describe';

export type ButtonProps = ComponentPropsWithRef<'button'> & ButtonOptions;

/**
 * A button. Its colours come from the theme by `design` and its dimensions by `size`; every
 * native button prop (`onClick`, `className`, `ref`, `aria-*`) passes through to the element.
 */
export const Button = ({ children, ...props }: ButtonProps) => {
  const { options, rest } = splitButtonOptions(props);
  return renderView(describeButton(options, foreign(children)), rest);
};
