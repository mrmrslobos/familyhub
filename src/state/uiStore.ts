import create from 'zustand';

interface UIState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: 'light',
  toggleTheme: () => {
    const current = get().theme;
    set({ theme: current === 'light' ? 'dark' : 'light' });
  },
}));