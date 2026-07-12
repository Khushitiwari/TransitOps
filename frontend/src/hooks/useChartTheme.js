import { useThemeStore } from '../store/themeStore.js';
import { getChartTheme } from '../utils/theme.js';

export function useChartTheme() {
  const theme = useThemeStore((s) => s.theme);
  return getChartTheme(theme === 'dark');
}
