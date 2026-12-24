// The design tokens, the hook that switches the theme in a React app, and the plain functions
// the hook is built on. The fonts are a separate import: `@future-standard-ui/theme/fonts.css`.
import './layers.css';
import './colors.css';
import './colors.aliases.css';
import './animation.css';
import './layout.css';
import './components.css';
import './base.css';

export { useThemeToggle } from './hooks/useThemeToggle';
export { applyTheme, getThemeController, type ThemeController } from './theme';
