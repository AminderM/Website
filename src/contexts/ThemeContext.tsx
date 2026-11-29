import React, { createContext, useContext, useEffect, ReactNode } from 'react';

interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  brightness: number;
  setBrightness: (v: number) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // The site uses one dark design everywhere. The context keeps its shape so the
  // tool pages that read `theme` keep working; it always reports dark.
  const theme = 'dark' as const;
  const brightness = 100;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.setProperty('--page-brightness', '100%');
    try {
      localStorage.removeItem('marketing-theme');
      localStorage.removeItem('marketing-brightness');
    } catch {}
  }, []);

  const toggleTheme = () => {};
  const setBrightness = (_v: number) => {};

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, brightness, setBrightness }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
