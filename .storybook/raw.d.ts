/** A file's text, for showing an example's source under it (`import source from './x.tsx?raw'`). */
declare module '*?raw' {
  const text: string;
  export default text;
}
