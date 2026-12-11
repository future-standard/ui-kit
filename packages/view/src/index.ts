/**
 * Descriptions: the framework-free form every kit component is written in.
 *
 * A component says what to draw as plain data (`ViewElement`: an element, its attributes, state,
 * handlers and children). A renderer draws it: `@future-standard-ui/view/dom` on a plain page,
 * `@future-standard-ui/view/react` in React. Descriptions are usually written as JSX through
 * `@future-standard-ui/view/jsx-runtime`, or with `h()` where there is no build step.
 */
export type {
  FlatChild,
  ViewAttributes,
  ViewChild,
  ViewElement,
  ViewEvent,
  ViewForeign,
  ViewHandler,
  ViewHandlers,
  ViewProps,
  ViewStyle,
} from './view';
export {
  classNames,
  flattenChildren,
  foreign,
  h,
  isViewElement,
  isViewForeign,
  toViewChild,
} from './view';
