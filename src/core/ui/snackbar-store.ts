import { create } from 'zustand';

interface SnackbarState {
  message: string | null;
  /** Changes with every message, so a new one restarts the snackbar timer. */
  id: number;
  show: (message: string) => void;
  dismiss: () => void;
}

export const useSnackbarStore = create<SnackbarState>((set) => ({
  message: null,
  id: 0,
  show: (message) => set((state) => ({ message, id: state.id + 1 })),
  dismiss: () => set({ message: null }),
}));
