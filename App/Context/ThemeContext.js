import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themes } from '../Utils/theme';

const ThemeContext = createContext({
  isDark: false,
  toggleDark: () => {},
  setDark: () => {},
  theme: themes.light,
});

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const val = await AsyncStorage.getItem('darkMode');
        setIsDark(val === 'true');
      } catch (e) {
        console.error('Failed to load theme:', e);
      }
    };
    loadTheme();
  }, []);

  const setDark = (value) => {
    setIsDark(value);
    AsyncStorage.setItem('darkMode', String(value)).catch((e) =>
      console.error('Failed to save theme:', e)
    );
  };

  const toggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      AsyncStorage.setItem('darkMode', String(next)).catch((e) =>
        console.error('Failed to save theme:', e)
      );
      return next;
    });
  };

  const theme = isDark ? themes.dark : themes.light;

  return (
    <ThemeContext.Provider value={{ isDark, toggleDark, setDark, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export { themes };
