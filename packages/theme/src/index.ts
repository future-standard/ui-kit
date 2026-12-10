// The design tokens. This entry has no framework in it: the built JavaScript does not import the
// stylesheet either, so it loads anywhere. Load the tokens as
// `@future-standard-ui/theme/styles.css`; React apps get them with `@future-standard-ui/theme/react`.
import './fonts.css';
import './colors.css';
import './colors.aliases.css';
import './animation.css';
import './layout.css';
import './components.css';
import './base.css';

export { applyTheme, getThemeController, type ThemeController } from './theme';
