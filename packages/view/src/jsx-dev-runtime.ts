/**
 * The development build of a bundler asks for this module instead of `jsx-runtime` and passes
 * extra debugging arguments, which descriptions have no use for.
 */
import { Fragment, type JSX, jsx, type ViewComponent } from './jsx-runtime';

export const jsxDEV = (
  type: string | ViewComponent,
  config: Record<string, unknown>,
  key?: string | number
) => jsx(type, config, key);

export { Fragment, type JSX };
