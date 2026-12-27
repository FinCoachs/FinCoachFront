import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { DARK_COLORS, LIGHT_COLORS } from '../constants/theme';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [choice, setChoice] = useState(null); // null : suit le réglage du téléphone

  useEffect(() => {
    readJson(STORAGE_KEYS.THEME).then((saved) => setChoice((current) => current ?? saved));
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

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
