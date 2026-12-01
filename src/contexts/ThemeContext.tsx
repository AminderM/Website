import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';

/* Site theme: Slate (dark) or Light, stored on <html data-ia-theme> and in localStorage "ia-theme".
   The script at the top of public/index.html sets it before first paint; the map tools use the same
   attribute and key. `theme` keeps the old 'dark' | 'light' shape for the tool pages that read it. */
export type IaTheme = 'slate' | 'light';
const KEY = 'ia-theme';

interface ThemeContextType {
  theme: 'light' | 'dark';
  iaTheme: IaTheme;
  setTheme: (t: IaTheme) => void;
  toggleTheme: () => void;
  brightness: number;
  setBrightness: (v: number) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const systemTheme = (): IaTheme =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'slate';

const saved = (): IaTheme | null => {
  try {
    const t = window.localStorage.getItem(KEY);
    return t === 'slate' || t === 'light' ? t : null;
  } catch {
    return null;
  }
};

const current = (): IaTheme => {
  if (typeof document === 'undefined') return 'slate';
  const a = document.documentElement.getAttribute('data-ia-theme');
  return a === 'light' || a === 'slate' ? a : saved() || systemTheme();
};

const apply = (t: IaTheme) => {
  const root = document.documentElement;
  root.setAttribute('data-ia-theme', t);
  // Tailwind's dark: variant and the tool pages' light/dark branches key off these classes.
  root.classList.toggle('dark', t === 'slate');
  root.classList.toggle('light', t === 'light');
};

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [iaTheme, setIa] = useState<IaTheme>(current);

  useEffect(() => {
    apply(iaTheme);
  }, [iaTheme]);

  useEffect(() => {
    try {
      window.localStorage.removeItem('marketing-theme');
      window.localStorage.removeItem('marketing-brightness');
    } catch {}
    // Follow the device setting live while the visitor hasn't picked a theme.
    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    const onSys = (e: MediaQueryListEvent) => { if (!saved()) setIa(e.matches ? 'light' : 'slate'); };
    // Another tab (or a map tool) changed the saved choice.
    const onStore = (e: StorageEvent) => {
      if (e.key === KEY) setIa(e.newValue === 'light' || e.newValue === 'slate' ? e.newValue : systemTheme());
    };
    mq?.addEventListener?.('change', onSys);
    window.addEventListener('storage', onStore);
    return () => {
      mq?.removeEventListener?.('change', onSys);
      window.removeEventListener('storage', onStore);
    };
  }, []);

  const setTheme = useCallback((t: IaTheme) => {
    try { window.localStorage.setItem(KEY, t); } catch {}
    setIa(t);
  }, []);
  const toggleTheme = useCallback(() => setTheme(iaTheme === 'slate' ? 'light' : 'slate'), [iaTheme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme: iaTheme === 'light' ? 'light' : 'dark',
        iaTheme,
        setTheme,
        toggleTheme,
        brightness: 100,
        setBrightness: () => {},
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};

/** Header Dark / Light switch. */
export const ThemeSwitch: React.FC<{ className?: string }> = ({ className }) => {
  const { iaTheme, setTheme } = useTheme();
  return (
    <div role="group" aria-label="Colour theme" className={`theme-switch${className ? ` ${className}` : ''}`}>
      <button type="button" aria-pressed={iaTheme === 'slate'} onClick={() => setTheme('slate')}>Dark</button>
      <button type="button" aria-pressed={iaTheme === 'light'} onClick={() => setTheme('light')}>Light</button>
    </div>
  );
};
