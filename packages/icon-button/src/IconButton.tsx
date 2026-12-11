/**
 * The icon button as a React component: the framework-free description in `describe.ts`, drawn
 * by React, with your props layered on the element.
 */
import type { ButtonProps } from '@future-standard-ui/button';
import { splitButtonOptions } from '@future-standard-ui/button/core';
import { foreign } from '@future-standard-ui/view';
import { renderView } from '@future-standard-ui/view/react';
import type { ReactElement } from 'react';
import { describeIconButton } from './describe';

export type IconButtonProps = Omit<ButtonProps, 'children'> & {
  icon: ReactElement;
  'aria-label': string;
};

export const IconButton = ({ icon, 'aria-label': label, ...props }: IconButtonProps) => {
  const { options, rest } = splitButtonOptions(props);
  return renderView(describeIconButton({ ...options, label }, foreign(icon)), rest);
};
