import { Camera, Cctv, Download, Ellipsis, Pencil, Play, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * Example icon set passed to `createTableCells({ icons })`, built on Lucide (the icon set the kit
 * standardises on — decided 2026-09-09). The kit itself ships no icon dependency; screens inject
 * whatever they need. Keys are the names schemas refer to (`options.icons`, `actions[].icon`); the
 * same key → Lucide name mapping lives in `docs/figma/examples/icons.json` for the Figma generator.
 */
const size = 16;

export const icons: Record<string, ReactNode> = {
  play: <Play size={size} />,
  download: <Download size={size} />,
  delete: <Trash2 size={size} />,
  edit: <Pencil size={size} />,
  more: <Ellipsis size={size} />,
  camera: <Camera size={size} />,
  ptz: <Cctv size={size} />,
};
