import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const themes = {
  light: {
    background: '#ffffff',
    text: '#111111',
    subtitle: '#666666',
    inputBg: '#ffffff',
    border: '#cccccc',
    primary: '#1FAD66',
  },
  dark: {
    background: '#121212',
    text: '#ffffff',
    subtitle: '#aaaaaa',
    inputBg: '#1e1e1e',
    border: '#333333',
    primary: '#1FAD66',
  },
};

const ThemeContext = createContext({ isDark: false, toggleDark: () => {}, theme: themes.light });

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

  const toggleDark = async () => {
    const next = !isDark;
    setIsDark(next);
    try {
      await AsyncStorage.setItem('darkMode', String(next));
    } catch (e) {
      console.error('Failed to save theme:', e);
    }
  };

  const theme = isDark ? themes.dark : themes.light;

  return (
    <ThemeContext.Provider value={{ isDark, toggleDark, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
