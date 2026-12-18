import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import { create } from 'zustand';

export const APPEARANCE_MODES = ['system', 'light', 'dark'] as const;
export type AppearanceMode = (typeof APPEARANCE_MODES)[number];

const APPEARANCE_KEY = 'gigflow.appearance.v1';
const appearanceSchema = z.enum(APPEARANCE_MODES);

interface AppearanceState {
  mode: AppearanceMode;
  loaded: boolean;
  load: () => Promise<void>;
  setMode: (mode: AppearanceMode) => Promise<void>;
}

export const useAppearanceStore = create<AppearanceState>((set) => ({
  mode: 'system',
  loaded: false,
  async load() {
    try {
      const raw = await AsyncStorage.getItem(APPEARANCE_KEY);
      const parsed = appearanceSchema.safeParse(raw);
      set({ mode: parsed.success ? parsed.data : 'system', loaded: true });
    } catch {
      set({ mode: 'system', loaded: true });
    }
  },
  async setMode(mode) {
    set({ mode });
    try {
      await AsyncStorage.setItem(APPEARANCE_KEY, mode);
    } catch {
      // Preference still applies for the active session even if persistence fails.
    }
  },
}));
