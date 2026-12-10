import { create } from 'zustand';

const THEME_KEY = 'kb_theme_mode';

function applyThemeClass(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

const initialTheme =
  (typeof localStorage !== 'undefined' && localStorage.getItem(THEME_KEY)) ||
  'light';
applyThemeClass(initialTheme);

export const useThemeStore = create((set) => ({
  theme: initialTheme,
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyThemeClass(next);
      return { theme: next };
    }),
  setTheme: (next) => {
    localStorage.setItem(THEME_KEY, next);
    applyThemeClass(next);
    set({ theme: next });
  },
}));
