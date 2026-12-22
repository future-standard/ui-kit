import { useCallback, useSyncExternalStore } from 'react';
import { getThemeController } from '../theme';

const subscribe = (listener: () => void) => getThemeController().subscribe(listener);
const isDark = () => getThemeController().isDark();
// There is no page to ask while rendering on a server.
const isDarkOnServer = () => false;

/**
 * The page's light / dark theme in a React component. A thin binding over the framework-free
 * controller (`getThemeController`), so every component that uses it agrees.
 */
export const useThemeToggle = () => {
  const isDarkThemeEnabled = useSyncExternalStore(subscribe, isDark, isDarkOnServer);

  const setIsDarkThemeEnabled = useCallback((next: boolean | ((previous: boolean) => boolean)) => {
    const theme = getThemeController();
    theme.setDark(typeof next === 'function' ? next(theme.isDark()) : next);
  }, []);
  const onThemeToggle = useCallback(() => getThemeController().toggle(), []);

  return {
    isDarkThemeEnabled,
    setIsDarkThemeEnabled,
    onThemeToggle,
    isLightMode: !isDarkThemeEnabled,
  };
};

export default useThemeToggle;
