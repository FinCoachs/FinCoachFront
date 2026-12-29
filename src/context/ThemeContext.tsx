import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { type Colors, DARK_COLORS, LIGHT_COLORS, ON_TINT } from '../constants/theme';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import { createStrictContext } from './createStrictContext';

/** « auto » suit le réglage du téléphone. */
export type Appearance = 'light' | 'dark' | 'auto';
type ThemeValue = {
  isDark: boolean;
  colors: Colors;
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
};

const [ThemeContextProvider, useThemeValue] = createStrictContext<ThemeValue>('useTheme');

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemScheme = useColorScheme();
  const [choice, setChoice] = useState<Appearance | null>(null); // null : pas encore lu, ou jamais choisi

  useEffect(() => {
    readJson<Appearance | null>(STORAGE_KEYS.THEME, null).then((saved) =>
      setChoice((current) => current ?? saved),
    );
  }, []);

  const appearance = choice ?? 'auto';
  const isDark = (appearance === 'auto' ? systemScheme : appearance) === 'dark';

  const setAppearance = useCallback((next: Appearance) => {
    setChoice(next);
    writeJson(STORAGE_KEYS.THEME, next);
  }, []);

  const value = useMemo(
    () => ({ isDark, appearance, setAppearance, colors: isDark ? DARK_COLORS : LIGHT_COLORS }),
    [isDark, appearance, setAppearance],
  );

  return <ThemeContextProvider value={value}>{children}</ThemeContextProvider>;
};

export const useTheme = useThemeValue;

const TINTED_COLORS: Colors = { ...LIGHT_COLORS, text: ON_TINT, textSecondary: ON_TINT };

/** Contenu posé sur une teinte vive : textes et icônes sombres, quel que soit le thème. */
export const TintedTheme = ({ children }: { children: ReactNode }) => {
  const theme = useThemeValue();
  const value = useMemo(() => ({ ...theme, isDark: false, colors: TINTED_COLORS }), [theme]);
  return <ThemeContextProvider value={value}>{children}</ThemeContextProvider>;
};
