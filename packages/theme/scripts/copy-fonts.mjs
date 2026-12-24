// Copies the fonts stylesheet and the Lato files into dist/ as they are. They are not bundled:
// the stylesheet imports the Noto fonts from their packages, and the product's bundler serves
// their files, only the character ranges a page uses. Bundling would put every file in the CSS.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

fs.mkdirSync(path.join(dist, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(root, 'src/fonts.css'), path.join(dist, 'fonts.css'));
for (const file of fs.readdirSync(path.join(root, 'src/fonts'))) {
  fs.copyFileSync(path.join(root, 'src/fonts', file), path.join(dist, 'fonts', file));
}
