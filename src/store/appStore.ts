import { create } from 'zustand';

interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
}

interface UIState {
  isLoading: boolean;
  loadingMessage: string;
}

interface AppState {
  auth: AuthState;
  ui: UIState;
  setAccessToken: (token: string | null) => void;
  setLoading: (isLoading: boolean, message?: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  auth: {
    accessToken: null,
    isAuthenticated: false,
  },
  ui: {
    isLoading: false,
    loadingMessage: '',
  },
  setAccessToken: (token) =>
    set((state) => ({
      auth: {
        ...state.auth,
        accessToken: token,
        isAuthenticated: !!token,
      },
    })),
  setLoading: (isLoading, message = '') =>
    set((state) => ({
      ui: {
        ...state.ui,
        isLoading,
        loadingMessage: message,
      },
    })),
}));
