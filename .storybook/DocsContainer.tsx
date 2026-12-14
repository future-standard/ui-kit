/** @jsxImportSource react */
// Storybook's docs pages are React in any Storybook, so this file says so: it is shared with the
// vanilla kit, whose own JSX is not React's.
/**
 * What every docs page sits in. It follows the theme chosen in Storybook's toolbar, so a docs
 * page is light or dark together with the components shown on it.
 */
import { applyTheme } from '@future-standard-ui/theme';
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import { type PropsWithChildren, useEffect, useLayoutEffect, useState } from 'react';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { themes } from 'storybook/theming';
import { isDarkChosen } from './theme';

export const KitDocsContainer = ({ context, children }: PropsWithChildren<DocsContainerProps>) => {
  const [dark, setDark] = useState(isDarkChosen);

  useEffect(() => {
    const follow = ({ globals }: { globals: Record<string, unknown> }) =>
      setDark(globals.theme === 'dark');
    context.channel.on(GLOBALS_UPDATED, follow);
    return () => context.channel.off(GLOBALS_UPDATED, follow);
  }, [context.channel]);

  // The kit's own theme as well: the page behind the docs, and every example on it.
  useLayoutEffect(() => applyTheme(dark), [dark]);

  return (
    <DocsContainer context={context} theme={dark ? themes.dark : themes.light}>
      {children}
    </DocsContainer>
  );
};
