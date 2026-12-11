/**
 * The button as a React component.
 *
 * It holds no markup of its own. It draws the framework-free description in `describe.tsx` and
 * layers your props on the element (`className`, `onClick`, `ref`, `aria-*`, …), so the React
 * button and the plain-DOM button cannot differ.
 */
import { foreign } from '@future-standard-ui/view';
import { renderView } from '@future-standard-ui/view/react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { type ButtonOptions, describeButton, splitButtonOptions } from './describe';

export type ButtonProps = ComponentPropsWithRef<'button'> &
  ButtonOptions & {
    /**
     * An icon, shown beside the label or on its own when there is no label. An icon-only button
     * needs `aria-label`: there is no text to read out.
     */
    icon?: ReactNode;
  };

/** React content as a description can hold it, or nothing when there is none. */
const content = (node: ReactNode) =>
  node === undefined || node === null || node === false || node === '' ? undefined : foreign(node);

/**
 * A button: a label, an icon, or both. Its colours come from the theme by `design` and its
 * dimensions by `size`; while `loading` it shows a spinner and cannot be pressed. Every native
 * button prop (`onClick`, `className`, `ref`, `aria-*`) passes through to the element.
 */
export const Button = ({ children, icon, ...props }: ButtonProps) => {
  const { options, rest } = splitButtonOptions(props);
  return renderView(describeButton({ ...options, icon: content(icon) }, content(children)), rest);
};
