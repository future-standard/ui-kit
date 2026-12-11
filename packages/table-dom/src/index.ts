// The generic plain-DOM renderer, re-exported so a table page needs one import.
export { createRoot, type ViewRoot } from '@future-standard-ui/view/dom';
export {
  type DomContent,
  type MountedTable,
  type MountTableOptions,
  mountTable,
} from './mountTable';
