import { createContext, useContext, useMemo } from 'react';
import { PALETTES } from './theme';

export const ThemeContext = createContext({ theme: 'auto', scheme: 'light', colors: PALETTES.light, changeTheme: async () => {} });

export const useColors = () => useContext(ThemeContext).colors;
export const useTheme = () => useContext(ThemeContext);

// memoised StyleSheet per palette, so a theme switch rebuilds styles once per component
export function useStyles(make) {
  const c = useColors();
  return useMemo(() => make(c), [make, c]);
}
