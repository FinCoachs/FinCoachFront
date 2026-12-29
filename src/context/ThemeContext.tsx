import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { type Colors, DARK_COLORS, LIGHT_COLORS, ON_TINT } from '../constants/theme';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import { createStrictContext } from './createStrictContext';

type ThemeName = 'dark' | 'light';
type ThemeValue = { isDark: boolean; colors: Colors; toggleTheme: () => void };

const [ThemeContextProvider, useThemeValue] = createStrictContext<ThemeValue>('useTheme');

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemScheme = useColorScheme();
  const [choice, setChoice] = useState<ThemeName | null>(null); // null : suit le réglage du téléphone

  useEffect(() => {
    readJson<ThemeName | null>(STORAGE_KEYS.THEME, null).then((saved) =>
      setChoice((current) => current ?? saved),
    );
  }, []);

  const isDark = (choice ?? systemScheme) === 'dark';

  const toggleTheme = useCallback(() => {
    const next = isDark ? 'light' : 'dark';
    setChoice(next);
    writeJson(STORAGE_KEYS.THEME, next);
  }, [isDark]);

  const value = useMemo(
    () => ({ isDark, toggleTheme, colors: isDark ? DARK_COLORS : LIGHT_COLORS }),
    [isDark, toggleTheme],
  );

  return <ThemeContextProvider value={value}>{children}</ThemeContextProvider>;
};

export const useTheme = useThemeValue;

const TINTED_COLORS: Colors = { ...LIGHT_COLORS, text: ON_TINT, textSecondary: ON_TINT };

/** Contenu posé sur une teinte vive : textes et icônes sombres, quel que soit le thème. */
export const TintedTheme = ({ children }: { children: ReactNode }) => {
  const { toggleTheme } = useThemeValue();
  const value = useMemo(() => ({ isDark: false, toggleTheme, colors: TINTED_COLORS }), [toggleTheme]);
  return <ThemeContextProvider value={value}>{children}</ThemeContextProvider>;
};
